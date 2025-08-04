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
import { ObjectUploader } from "./ObjectUploader";
import type { UploadResult } from "@uppy/core";

interface ProductImageManagerProps {
  productId: string;
  productName: string;
}

export function ProductImageManager({ productId, productName }: ProductImageManagerProps) {
  const [newImageAlt, setNewImageAlt] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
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
      setUploadedImageUrl("");
      setNewImageAlt("");
      setShowAddForm(false);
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

  const handleGetUploadParameters = async () => {
    try {
      const response = await fetch("/api/objects/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get upload URL",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const imageUrl = uploadedFile.uploadURL || "";
      setUploadedImageUrl(imageUrl);
      toast({
        title: "Upload Complete",
        description: "Image uploaded successfully. Now add a description.",
      });
    }
  };

  const handleAddImage = () => {
    if (!uploadedImageUrl) {
      toast({
        title: "Error",
        description: "Please upload an image first",
        variant: "destructive",
      });
      return;
    }

    addImageMutation.mutate({
      imageUrl: uploadedImageUrl,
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
        {!showAddForm ? (
          <Button
            onClick={() => setShowAddForm(true)}
            className="w-full bg-gold hover:bg-bronze text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Photo
          </Button>
        ) : (
          <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
            <h3 className="font-semibold mb-3">Add New Photo</h3>
            <div className="space-y-4">
              <div>
                <Label>Upload Image</Label>
                <div className="mt-2">
                  <ObjectUploader
                    maxNumberOfFiles={1}
                    maxFileSize={10485760} // 10MB
                    onGetUploadParameters={handleGetUploadParameters}
                    onComplete={handleUploadComplete}
                    buttonClassName="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploadedImageUrl ? "Upload Another Image" : "Select Image File"}
                  </ObjectUploader>
                </div>
                {uploadedImageUrl && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-green-700">✓ Image uploaded successfully</p>
                  </div>
                )}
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
              <div className="flex gap-2">
                <Button 
                  onClick={handleAddImage}
                  disabled={!uploadedImageUrl || addImageMutation.isPending}
                  className="bg-gold hover:bg-bronze text-white"
                >
                  {addImageMutation.isPending ? "Adding..." : "Add Photo"}
                </Button>
                <Button 
                  onClick={() => {
                    setShowAddForm(false);
                    setUploadedImageUrl("");
                    setNewImageAlt("");
                  }}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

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