import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UploadedImage } from "@/lib/types";
import { ObjectUploader } from "./ObjectUploader";
import type { UploadResult } from "@uppy/core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Edit3, Package, Upload, DollarSign } from "lucide-react";

export function ImageGalleryAdmin() {
  const [editingImage, setEditingImage] = useState<UploadedImage | null>(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: uploadedImages, isLoading } = useQuery<UploadedImage[]>({
    queryKey: ["/api/uploaded-images"],
  });

  const normalizeImageUrl = (uploadUrl: string): string => {
    if (uploadUrl.startsWith("https://storage.googleapis.com/")) {
      const url = new URL(uploadUrl);
      const pathParts = url.pathname.split("/");
      
      if (pathParts.length > 3 && pathParts[2] === ".private" && pathParts[3] === "uploads") {
        const objectId = pathParts[4];
        return `/objects/uploads/${objectId}`;
      }
    }
    return uploadUrl;
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const rawImageUrl = uploadedFile.uploadURL || "";
      const normalizedImageUrl = normalizeImageUrl(rawImageUrl);
      setUploadedImageUrl(normalizedImageUrl);
      toast({
        title: "Upload Complete",
        description: "Image uploaded successfully! Now add details.",
      });
    }
  };

  const getUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload");
    const { uploadURL } = await response.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
    };
  };

  const createImageMutation = useMutation({
    mutationFn: async (imageData: any) => {
      const response = await apiRequest("POST", "/api/uploaded-images", imageData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploaded-images"] });
      setShowUploadForm(false);
      setUploadedImageUrl("");
      toast({
        title: "Success",
        description: "Image details saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save image details",
        variant: "destructive",
      });
    },
  });

  const updateImageMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PUT", `/api/uploaded-images/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploaded-images"] });
      setEditingImage(null);
      toast({
        title: "Success",
        description: "Image updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update image",
        variant: "destructive",
      });
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/uploaded-images/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploaded-images"] });
      toast({
        title: "Success",
        description: "Image deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive",
      });
    },
  });

  const convertToProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/uploaded-images/${id}/convert-to-product`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploaded-images"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Success",
        description: "Image converted to product successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to convert to product. Ensure name and price are set.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitNewImage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const price = formData.get('price') as string;
    const priceInCents = price ? Math.round(parseFloat(price) * 100) : undefined;

    createImageMutation.mutate({
      imageUrl: uploadedImageUrl,
      name: formData.get('name'),
      description: formData.get('description'),
      price: priceInCents,
      stock: formData.get('stock') === 'on',
      category: formData.get('category') || 'gemstone',
    });
  };

  const handleSubmitEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingImage) return;
    
    const formData = new FormData(e.currentTarget);
    const price = formData.get('price') as string;
    const priceInCents = price ? Math.round(parseFloat(price) * 100) : undefined;

    updateImageMutation.mutate({
      id: editingImage.id,
      updates: {
        name: formData.get('name'),
        description: formData.get('description'),
        price: priceInCents,
        stock: formData.get('stock') === 'on',
        category: formData.get('category'),
      },
    });
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading uploaded images...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal">Image Gallery Management</h2>
        <Dialog open={showUploadForm} onOpenChange={setShowUploadForm}>
          <DialogTrigger asChild>
            <Button className="bg-gold hover:bg-gold/90 text-charcoal">
              <Upload className="h-4 w-4 mr-2" />
              Upload New Image
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Upload New Gemstone Image</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {!uploadedImageUrl ? (
                <div className="text-center">
                  <ObjectUploader
                    maxNumberOfFiles={1}
                    maxFileSize={10485760}
                    onGetUploadParameters={getUploadParameters}
                    onComplete={handleUploadComplete}
                  >
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      <span>Choose Image</span>
                    </div>
                  </ObjectUploader>
                  <p className="text-sm text-muted-foreground mt-2">
                    Upload a high-quality image of your gemstone
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitNewImage} className="space-y-4">
                  <div className="text-center">
                    <img
                      src={uploadedImageUrl}
                      alt="Uploaded"
                      className="w-32 h-32 object-cover rounded-lg mx-auto"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="name">Gemstone Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="e.g., Rose Quartz Crystal"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Detailed description of the gemstone..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="price">Price (USD)</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select name="category" defaultValue="gemstone">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gemstone">Gemstone</SelectItem>
                        <SelectItem value="crystal">Crystal</SelectItem>
                        <SelectItem value="rare-specimen">Rare Specimen</SelectItem>
                        <SelectItem value="birthstone">Birthstone</SelectItem>
                        <SelectItem value="healing-stone">Healing Stone</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch id="stock" name="stock" defaultChecked />
                    <Label htmlFor="stock">In Stock</Label>
                  </div>

                  <div className="flex space-x-2">
                    <Button type="submit" className="flex-1">
                      Save Details
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowUploadForm(false);
                        setUploadedImageUrl("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {uploadedImages?.map((image) => (
          <Card key={image.id} className="overflow-hidden">
            <div className="aspect-square relative">
              <img
                src={image.imageUrl}
                alt={image.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 flex space-x-2">
                <Badge variant={image.stock ? "default" : "secondary"}>
                  {image.stock ? "In Stock" : "Out of Stock"}
                </Badge>
                {image.isProduct && (
                  <Badge variant="outline" className="bg-green-100">
                    Product
                  </Badge>
                )}
              </div>
            </div>
            
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-2">{image.name}</h3>
              
              {image.description && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {image.description}
                </p>
              )}
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-gold" />
                  <span className="font-medium">
                    {image.price ? `$${(image.price / 100).toFixed(2)}` : "No price set"}
                  </span>
                </div>
                <Badge variant="outline">{image.category}</Badge>
              </div>

              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingImage(image)}
                  className="flex-1"
                >
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                
                {!image.isProduct && image.price && image.name && (
                  <Button
                    size="sm"
                    onClick={() => convertToProductMutation.mutate(image.id)}
                    disabled={convertToProductMutation.isPending}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Package className="h-4 w-4 mr-1" />
                    To Product
                  </Button>
                )}
                
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteImageMutation.mutate(image.id)}
                  disabled={deleteImageMutation.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingImage} onOpenChange={() => setEditingImage(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Image Details</DialogTitle>
          </DialogHeader>
          {editingImage && (
            <form onSubmit={handleSubmitEdit} className="space-y-4">
              <div className="text-center">
                <img
                  src={editingImage.imageUrl}
                  alt={editingImage.name}
                  className="w-32 h-32 object-cover rounded-lg mx-auto"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-name">Gemstone Name</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={editingImage.name}
                  required
                />
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  defaultValue={editingImage.description || ""}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="edit-price">Price (USD)</Label>
                <Input
                  id="edit-price"
                  name="price"
                  type="number"
                  step="0.01"
                  defaultValue={editingImage.price ? (editingImage.price / 100).toFixed(2) : ""}
                />
              </div>

              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Select name="category" defaultValue={editingImage.category || "gemstone"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemstone">Gemstone</SelectItem>
                    <SelectItem value="crystal">Crystal</SelectItem>
                    <SelectItem value="rare-specimen">Rare Specimen</SelectItem>
                    <SelectItem value="birthstone">Birthstone</SelectItem>
                    <SelectItem value="healing-stone">Healing Stone</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-stock"
                  name="stock"
                  defaultChecked={editingImage.stock}
                />
                <Label htmlFor="edit-stock">In Stock</Label>
              </div>

              <div className="flex space-x-2">
                <Button type="submit" className="flex-1">
                  Update
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingImage(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {(!uploadedImages || uploadedImages.length === 0) && (
        <div className="text-center py-12">
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">
            No images uploaded yet
          </h3>
          <p className="text-muted-foreground">
            Upload your first gemstone image to get started with the gallery management.
          </p>
        </div>
      )}
    </div>
  );
}