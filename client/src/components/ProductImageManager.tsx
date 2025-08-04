import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, GripVertical, Upload } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import type { ProductImage } from "@/lib/types";

interface ProductImageManagerProps {
  productId: string;
  productName: string;
}

export function ProductImageManager({ productId, productName }: ProductImageManagerProps) {
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");
  const queryClient = useQueryClient();

  // Fetch product images
  const { data: images = [], isLoading } = useQuery<ProductImage[]>({
    queryKey: ["/api/products", productId, "images"],
  });

  // Add image mutation
  const addImageMutation = useMutation({
    mutationFn: async (imageData: { imageUrl: string; altText?: string; sortOrder: number }) => {
      return apiRequest(`/api/products/${productId}/images`, "POST", imageData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "images"] });
      setNewImageUrl("");
      setNewImageAlt("");
      toast({
        title: "Success",
        description: "Image added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add image",
        variant: "destructive",
      });
    },
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: async (imageId: string) => {
      return apiRequest(`/api/product-images/${imageId}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "images"] });
      toast({
        title: "Success",
        description: "Image deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive",
      });
    },
  });

  // Reorder images mutation
  const reorderImagesMutation = useMutation({
    mutationFn: async (imageIds: string[]) => {
      return apiRequest(`/api/products/${productId}/images/reorder`, "PUT", { imageIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "images"] });
      toast({
        title: "Success",
        description: "Images reordered successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to reorder images",
        variant: "destructive",
      });
    },
  });

  const handleAddImage = () => {
    if (!newImageUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter an image URL",
        variant: "destructive",
      });
      return;
    }

    addImageMutation.mutate({
      imageUrl: newImageUrl,
      altText: newImageAlt || undefined,
      sortOrder: images.length,
    });
  };

  const handleDeleteImage = (imageId: string) => {
    if (confirm("Are you sure you want to delete this image?")) {
      deleteImageMutation.mutate(imageId);
    }
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    const reorderedImages = [...images];
    const [movedImage] = reorderedImages.splice(fromIndex, 1);
    reorderedImages.splice(toIndex, 0, movedImage);
    
    const imageIds = reorderedImages.map((img) => img.id);
    reorderImagesMutation.mutate(imageIds);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading Images...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Photo Gallery for {productName}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Image Section */}
        <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
          <h3 className="font-semibold mb-3">Add New Photo</h3>
          <div className="space-y-3">
            <div>
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Enter image URL or upload to attached assets"
              />
            </div>
            <div>
              <Label htmlFor="altText">Alt Text (Optional)</Label>
              <Textarea
                id="altText"
                value={newImageAlt}
                onChange={(e) => setNewImageAlt(e.target.value)}
                placeholder="Describe the image for accessibility"
                rows={2}
              />
            </div>
            <Button 
              onClick={handleAddImage} 
              disabled={addImageMutation.isPending}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              {addImageMutation.isPending ? "Adding..." : "Add Photo"}
            </Button>
          </div>
        </div>

        {/* Images List */}
        <div className="space-y-4">
          <h3 className="font-semibold">Current Photos ({images.length})</h3>
          {images.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No photos added yet. Add your first photo above.
            </p>
          ) : (
            <div className="grid gap-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="flex items-center gap-4 p-3 border rounded-lg bg-white dark:bg-gray-900"
                >
                  <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                  
                  <img
                    src={image.imageUrl}
                    alt={image.altText || "Product image"}
                    className="w-16 h-16 object-cover rounded"
                  />
                  
                  <div className="flex-1">
                    <p className="font-medium text-sm">Photo {index + 1}</p>
                    <p className="text-xs text-gray-500 truncate max-w-md">
                      {image.imageUrl}
                    </p>
                    {image.altText && (
                      <p className="text-xs text-gray-600 mt-1">{image.altText}</p>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    {index > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => moveImage(index, index - 1)}
                      >
                        ↑
                      </Button>
                    )}
                    {index < images.length - 1 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => moveImage(index, index + 1)}
                      >
                        ↓
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteImage(image.id)}
                      disabled={deleteImageMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="text-sm text-gray-600 bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
            <strong>Gallery Preview:</strong> The first photo will be the main product image. 
            Additional photos will show in a slideshow when customers hover or click on the product.
          </div>
        )}
      </CardContent>
    </Card>
  );
}