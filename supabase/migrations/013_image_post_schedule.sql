-- One queue entry per scheduled post; target-level publishing remains idempotent.
CREATE TABLE public.image_post_schedule (
  post_id uuid PRIMARY KEY REFERENCES public.posts(id) ON DELETE CASCADE,
  due_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','needs_action','cancelled')),
  claimed_at timestamptz,
  finished_at timestamptz,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX image_post_schedule_due ON public.image_post_schedule(due_at) WHERE status = 'pending';
ALTER TABLE public.image_post_schedule ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.image_post_schedule FROM anon, authenticated;
GRANT ALL ON public.image_post_schedule TO service_role;

CREATE FUNCTION public.schedule_image_post(p_post_id uuid, p_due_at timestamptz)
RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF p_due_at <= now() THEN RAISE EXCEPTION 'Schedule must be in the future'; END IF;
  UPDATE posts SET status='scheduled', scheduled_at=p_due_at WHERE id=p_post_id AND status='draft';
  IF NOT FOUND THEN RAISE EXCEPTION 'Post is not a draft'; END IF;
  IF NOT EXISTS (SELECT 1 FROM post_targets WHERE post_id=p_post_id) OR
     EXISTS (SELECT 1 FROM post_targets WHERE post_id=p_post_id AND publish_status <> 'pending') THEN
    RAISE EXCEPTION 'Targets are not ready';
  END IF;
  UPDATE post_targets SET scheduled_time=p_due_at WHERE post_id=p_post_id;
  INSERT INTO image_post_schedule(post_id,due_at) VALUES(p_post_id,p_due_at);
END $$;

CREATE FUNCTION public.cancel_image_post_schedule(p_post_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  -- Same lock order as the worker, so cancel cannot race a successful claim.
  UPDATE image_post_schedule SET status='cancelled', finished_at=now() WHERE post_id=p_post_id AND status='pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Schedule is already processing or finished'; END IF;
  UPDATE posts SET status='cancelled' WHERE id=p_post_id AND status='scheduled';
  IF NOT FOUND THEN RAISE EXCEPTION 'Post is not scheduled'; END IF;
  UPDATE post_targets SET publish_status='cancelled' WHERE post_id=p_post_id AND publish_status='pending';
END $$;

CREATE FUNCTION public.claim_image_post_schedule()
RETURNS SETOF public.image_post_schedule LANGUAGE plpgsql SET search_path = public AS $$
DECLARE job public.image_post_schedule;
BEGIN
  SELECT * INTO job FROM image_post_schedule WHERE status='pending' AND due_at<=now()
    ORDER BY due_at FOR UPDATE SKIP LOCKED LIMIT 1;
  IF NOT FOUND THEN RETURN; END IF;
  UPDATE posts SET status='publishing' WHERE id=job.post_id AND status='scheduled';
  IF NOT FOUND THEN
    UPDATE image_post_schedule SET status='needs_action', error_message='Post state changed' WHERE post_id=job.post_id;
    RETURN;
  END IF;
  RETURN QUERY UPDATE image_post_schedule SET status='processing', claimed_at=now()
    WHERE post_id=job.post_id RETURNING *;
END $$;

REVOKE ALL ON FUNCTION public.schedule_image_post(uuid,timestamptz) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cancel_image_post_schedule(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_image_post_schedule() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.schedule_image_post(uuid,timestamptz) TO service_role;
GRANT EXECUTE ON FUNCTION public.cancel_image_post_schedule(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_image_post_schedule() TO service_role;