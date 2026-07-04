"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, X, Sparkles, Loader2, ImageIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  fetchAdminCategories,
  createAdminProduct,
  updateAdminProduct,
  aiFillProduct,
} from "@/modules/admin/api-client";
import type { AdminProduct } from "@/modules/admin/types";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  shortDesc: z.string().optional().default(""),
  description: z.string().optional().default(""),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  compareAtPrice: z.coerce.number().min(0).optional().nullable().default(null),
  categoryId: z.string().min(1, "Category is required"),
  stock: z.coerce.number().int().min(0, "Stock must be 0 or greater"),
  images: z.string().optional().default("[]"),
  tags: z.string().optional().default(""),
  featured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productSchema>;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: AdminProduct | null;
}

export default function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: ProductFormDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = !!product;

  const { data: categoriesData } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: fetchAdminCategories,
  });

  const categories = categoriesData?.categories ?? [];

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      shortDesc: "",
      description: "",
      price: 0,
      compareAtPrice: null,
      categoryId: "",
      stock: 0,
      images: "[]",
      tags: "",
      featured: false,
      isBestSeller: false,
      isNewArrival: false,
    },
  });

  // ─── AI Auto-Fill State ────────────────────────────────────────────────────
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetImageState = useCallback(() => {
    setPreviewUrl(null);
    setImageBase64(null);
    setImageMimeType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  // Clean up preview URL when dialog closes
  useEffect(() => {
    if (!open) {
      resetImageState();
    }
  }, [open, resetImageState]);

  // Populate form when editing
  useEffect(() => {
    if (product && open) {
      form.reset({
        name: product.name,
        slug: product.slug,
        shortDesc: product.shortDesc ?? "",
        description: product.description ?? "",
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        categoryId: product.categoryId,
        stock: product.stock,
        images: product.images,
        tags: product.tags ?? "",
        featured: product.featured,
        isBestSeller: product.isBestSeller,
        isNewArrival: product.isNewArrival,
      });
    } else if (!product && open) {
      form.reset({
        name: "",
        slug: "",
        shortDesc: "",
        description: "",
        price: 0,
        compareAtPrice: null,
        categoryId: "",
        stock: 0,
        images: "[]",
        tags: "",
        featured: false,
        isBestSeller: false,
        isNewArrival: false,
      });
    }
  }, [product, open, form]);

  // Auto-generate slug from name
  const nameValue = form.watch("name");
  const slugManual = React.useRef(false);

  useEffect(() => {
    if (!slugManual.current && nameValue && !product) {
      form.setValue("slug", slugify(nameValue));
    }
  }, [nameValue, form, product]);

  // ─── Image Handling ────────────────────────────────────────────────────────

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be under 10MB");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setImageMimeType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip the data URI prefix to get raw base64
      const base64 = result.split(",")[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  // ─── AI Fill ────────────────────────────────────────────────────────────────

  const handleAiFill = async () => {
    if (!imageBase64 || !imageMimeType) {
      toast.error("Please upload an image first");
      return;
    }

    setAiLoading(true);
    try {
      const { product: filled } = await aiFillProduct(imageBase64, imageMimeType);

      // Map categoryId slug to actual category ID
      const catId =
        categories.find((c) => c.slug === filled.categoryId)?.id ?? categories[0]?.id ?? "";

      form.setValue("name", filled.name);
      slugManual.current = true; // AI sets slug directly
      form.setValue("slug", filled.slug);
      form.setValue("shortDesc", filled.shortDesc);
      form.setValue("description", filled.description);
      form.setValue("price", filled.price);
      form.setValue("compareAtPrice", filled.compareAtPrice);
      form.setValue("categoryId", catId);
      form.setValue("stock", filled.stock);
      form.setValue("tags", filled.tags);
      form.setValue("featured", filled.featured);
      form.setValue("isBestSeller", filled.isBestSeller);
      form.setValue("isNewArrival", filled.isNewArrival);

      toast.success("AI filled all product details!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "AI fill failed";
      toast.error(msg);
    } finally {
      setAiLoading(false);
    }
  };

  // ─── Submit ────────────────────────────────────────────────────────────────

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => createAdminProduct(data),
    onSuccess: () => {
      toast.success("Product created successfully");
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      updateAdminProduct(id, data),
    onSuccess: () => {
      toast.success("Product updated successfully");
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const onSubmit = (values: ProductFormValues) => {
    const payload: Record<string, unknown> = {
      ...values,
      tags: values.tags
        ? JSON.stringify(values.tags.split(",").map((t) => t.trim()).filter(Boolean))
        : null,
    };

    try {
      JSON.parse(values.images);
    } catch {
      toast.error("Images must be a valid JSON array of URLs");
      return;
    }

    if (isEditing && product) {
      updateMutation.mutate({ id: product.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Product" : "Add Product"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the product details below."
              : "Fill in the details to create a new product."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* ─── AI Auto-Fill Section (only for new products) ──────────────── */}
            {!isEditing && (
              <div className="rounded-lg border border-dashed border-primary/40 bg-primary/5 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles size={18} className="text-primary" />
                  <span className="text-sm font-semibold text-primary">
                    AI Auto-Fill from Image
                  </span>
                </div>
                <p className="mb-3 text-xs text-muted-foreground">
                  Upload a product photo and AI will automatically fill in all the details below.
                </p>

                {/* Drop Zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => !aiLoading && fileInputRef.current?.click()}
                  className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
                    isDragging
                      ? "border-primary bg-primary/10"
                      : previewUrl
                        ? "border-primary/30 bg-background"
                        : "border-muted-foreground/25 bg-muted/50 hover:border-primary/50 hover:bg-muted"
                  } ${aiLoading ? "pointer-events-none opacity-60" : ""}`}
                  style={{ minHeight: previewUrl ? "140px" : "120px" }}
                >
                  {previewUrl ? (
                    <div className="relative flex flex-col items-center gap-2 p-3">
                      <img
                        src={previewUrl}
                        alt="Upload preview"
                        className="max-h-28 rounded-md object-contain"
                      />
                      {!aiLoading && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            resetImageState();
                          }}
                          className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground shadow-sm hover:bg-destructive/90"
                        >
                          <X size={14} />
                        </button>
                      )}
                      {aiLoading && (
                        <p className="text-xs text-primary font-medium animate-pulse">
                          Analyzing product...
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-4">
                      <div className="rounded-full bg-primary/10 p-3">
                        <ImageIcon size={24} className="text-primary" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">
                          Drop an image here or click to browse
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PNG, JPG, WebP up to 10MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />

                {/* AI Fill Button */}
                <div className="mt-3 flex items-center gap-3">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    disabled={!imageBase64 || aiLoading}
                    onClick={handleAiFill}
                    className="gap-2"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        Auto-Fill with AI
                      </>
                    )}
                  </Button>
                  {previewUrl && !aiLoading && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={resetImageState}
                      className="text-muted-foreground"
                    >
                      <X size={14} className="mr-1" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Product name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="product-slug"
                        {...field}
                        onChange={(e) => {
                          slugManual.current = true;
                          field.onChange(e);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="shortDesc"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Short Description</FormLabel>
                  <FormControl>
                    <Input placeholder="Brief description for cards" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Full product description"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price *</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min="0" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="compareAtPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compare at Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(e.target.value ? Number(e.target.value) : null)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock *</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="images"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Images</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='["/images/product.jpg"]'
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Enter a JSON array of image URLs
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                  <FormControl>
                    <Input placeholder="tag1, tag2, tag3" {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Comma-separated tags
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-wrap gap-6">
              <FormField
                control={form.control}
                name="featured"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <Label className="cursor-pointer">Featured</Label>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isBestSeller"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <Label className="cursor-pointer">Best Seller</Label>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isNewArrival"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <Label className="cursor-pointer">New Arrival</Label>
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}