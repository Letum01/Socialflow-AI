-- Safely requeue only failed targets after an image post needs manual action.
CREATE FUNCTION public.retry_image_post_schedule(p_post_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  schedule_status text;
  post_status text;
BEGIN
  SELECT status INTO schedule_status
  FROM image_post_schedule
  WHERE post_id = p_post_id
  FOR UPDATE;

  IF schedule_status IS NULL THEN
    RAISE EXCEPTION 'Schedule not found';
  END IF;
  IF schedule_status <> 'needs_action' THEN
    RAISE EXCEPTION 'Schedule is not ready for retry';
  END IF;

  SELECT status INTO post_status
  FROM posts
  WHERE id = p_post_id
  FOR UPDATE;

  IF post_status <> 'needs_action' THEN
    RAISE EXCEPTION 'Post is not waiting for action';
  END IF;
  IF EXISTS (SELECT 1 FROM post_targets WHERE post_id = p_post_id AND publish_status = 'publishing') THEN
    RAISE EXCEPTION 'A target is still being processed';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM post_targets WHERE post_id = p_post_id AND publish_status IN ('needs_action', 'failed')) THEN
    RAISE EXCEPTION 'No failed targets to retry';
  END IF;

  UPDATE post_targets
  SET publish_status = 'pending', error_message = NULL
  WHERE post_id = p_post_id AND publish_status IN ('needs_action', 'failed');

  UPDATE posts
  SET status = 'scheduled', scheduled_at = now(), published_at = NULL
  WHERE id = p_post_id;

  UPDATE image_post_schedule
  SET status = 'pending', due_at = now(), claimed_at = NULL, finished_at = NULL, error_message = NULL
  WHERE post_id = p_post_id;
END $$;

REVOKE ALL ON FUNCTION public.retry_image_post_schedule(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.retry_image_post_schedule(uuid) TO service_role;