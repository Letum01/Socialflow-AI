"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ProductForm } from "@/components/modules/products/product-form";
import { CategoryForm } from "@/components/modules/products/category-form";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { useToast } from "@/components/ui/use-toast";
import { Product, Category } from "@/types/database";
import { Plus, Trash2, RefreshCw } from "lucide-react";

export function ProductsClient() {
  const { toast } = useToast();
  const { workspaceId, userId, dbReady } = useWorkspace();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tab, setTab] = useState<"products" | "new-product" | "new-category">("products");
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch(`/api/products?workspaceId=${workspaceId}`),
        userId ? fetch(`/api/categories?workspaceId=${workspaceId}&userId=${userId}`) : Promise.resolve(null),
      ]);
      const pData = await pRes.json();
      if (!pData.error) setProducts(pData.products || []);
      if (cRes) {
        const cData = await cRes.json();
        if (!cData.error) setCategories(cData.categories || []);
      }
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId, userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadData(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  async function handleDeleteProduct(id: string) {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.error) {
      toast({ title: "Lỗi", description: data.error });
      return;
    }
    toast({ title: "Đã xóa sản phẩm" });
    await loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 justify-end">
        <Button variant={tab === "products" ? "default" : "outline"} size="sm" onClick={() => setTab("products")}>
          Danh sách ({products.length})
        </Button>
        <Button variant={tab === "new-product" ? "default" : "outline"} size="sm" onClick={() => setTab("new-product")}>
          <Plus className="mr-1 h-4 w-4" /> Thêm sản phẩm
        </Button>
        <Button variant={tab === "new-category" ? "default" : "outline"} size="sm" onClick={() => setTab("new-category")}>
          <Plus className="mr-1 h-4 w-4" /> Thêm danh mục
        </Button>
        <Button variant="ghost" size="sm" onClick={loadData} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {(!dbReady || !workspaceId) && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          Chưa có Workspace hoạt động. Hãy tạo Workspace tại <a href="/workspace" className="underline font-medium">Không gian làm việc</a>.
        </div>
      )}

      {tab === "new-product" && (
        <Card><CardContent className="pt-6">
          <ProductForm mode="create" onBack={() => setTab("products")} onSubmit={async (data) => {
            if (!workspaceId) throw new Error("Chưa có workspace");
            const res = await fetch("/api/products", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...data, workspaceId }),
            });
            const result = await res.json();
            if (result.error) throw new Error(result.error);
            await loadData();
            setTab("products");
          }} />
        </CardContent></Card>
      )}

      {tab === "new-category" && (
        <Card><CardContent className="pt-6">
          <CategoryForm mode="create" onBack={() => setTab("products")} onSubmit={async (data) => {
            if (!workspaceId || !userId) throw new Error("Chưa có workspace hoặc user");
            const res = await fetch("/api/categories", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...data, workspaceId, userId }),
            });
            const result = await res.json();
            if (result.error) throw new Error(result.error);
            await loadData();
            setTab("products");
          }} />
        </CardContent></Card>
      )}

      {tab === "products" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Danh sách sản phẩm {categories.length > 0 ? `(${categories.length} danh mục)` : ""}</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow>
                <TableHead>SKU</TableHead><TableHead>Tên sản phẩm</TableHead><TableHead>Giá bán</TableHead>
                <TableHead>Tồn kho</TableHead><TableHead>Trạng thái</TableHead><TableHead>Hành động</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Chưa có sản phẩm nào.</TableCell></TableRow>
                ) : products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.price ? `${Number(p.price).toLocaleString("vi-VN")} đ` : "-"}</TableCell>
                    <TableCell>{p.stock_quantity}</TableCell>
                    <TableCell><Badge variant={p.status === "active" ? "success" : "secondary"}>{p.status}</Badge></TableCell>
                    <TableCell><Button size="sm" variant="destructive" onClick={() => handleDeleteProduct(p.id)}><Trash2 className="h-3 w-3" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}