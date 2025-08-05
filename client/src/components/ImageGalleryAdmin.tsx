import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ObjectUploader } from '@/components/ObjectUploader';
import { useToast } from '@/hooks/use-toast';
import type { UploadedImage, InsertUploadedImage } from '@shared/schema';
import { 
  Search, Upload, Edit3, Trash2, Eye, Star, 
  Package, Filter, Grid, List, Download,
  MapPin, Gem, Scale, Ruler
} from 'lucide-react';

/**
 * Comprehensive Image Gallery Admin Component
 * 
 * This component provides a complete administrative interface for managing
 * uploaded gemstone photos with permanent database storage.
 * 
 * Features:
 * - Upload new gemstone photos with comprehensive metadata
 * - View and edit detailed gemstone information
 * - Search and filter functionality
 * - Convert images to products for the main website
 * - Featured image management
 * - Batch operations for multiple images
 * - View tracking and analytics
 */
export function ImageGalleryAdmin() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [editingImage, setEditingImage] = useState<UploadedImage | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query for uploaded images with filtering
  const { data: images = [], isLoading } = useQuery({
    queryKey: ['/api/uploaded-images', { search: searchTerm, category: categoryFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter && categoryFilter !== 'all') params.append('category', categoryFilter);
      
      const url = `/api/uploaded-images${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch images');
      return response.json();
    }
  });

  // Mutations for image operations
  const createImageMutation = useMutation({
    mutationFn: async (imageData: InsertUploadedImage) => {
      const response = await fetch('/api/uploaded-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(imageData)
      });
      if (!response.ok) throw new Error('Failed to create image');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/uploaded-images'] });
      toast({ title: "Success", description: "Image uploaded and saved successfully!" });
      setIsUploadDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save image", variant: "destructive" });
    }
  });

  const updateImageMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertUploadedImage> }) => {
      const response = await fetch(`/api/uploaded-images/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update image');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/uploaded-images'] });
      toast({ title: "Success", description: "Image updated successfully!" });
      setEditingImage(null);
    }
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/uploaded-images/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete image');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/uploaded-images'] });
      toast({ title: "Success", description: "Image deleted successfully!" });
    }
  });

  const convertToProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/uploaded-images/${id}/convert-to-product`, {
        method: 'POST'
      });
      if (!response.ok) throw new Error('Failed to convert to product');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/uploaded-images'] });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({ title: "Success", description: "Image converted to product successfully!" });
    }
  });

  const batchUpdateMutation = useMutation({
    mutationFn: async (data: { ids: string[]; updates: Partial<InsertUploadedImage> }) => {
      const response = await fetch('/api/uploaded-images/batch', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to batch update');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/uploaded-images'] });
      toast({ title: "Success", description: "Batch update completed!" });
      setSelectedImages([]);
    }
  });

  // Handle file upload completion
  const handleUploadComplete = async (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      
      // Create initial image record with basic info
      const imageData: InsertUploadedImage = {
        imageUrl: uploadedFile.uploadURL,
        name: uploadedFile.name || 'New Gemstone',
        description: 'Please add description and details',
        category: 'gemstone',
        stock: true,
        featured: false,
        isProduct: false
      };

      createImageMutation.mutate(imageData);
    }
  };

  // Handle image editing
  const handleImageEdit = (image: UploadedImage) => {
    setEditingImage(image);
  };

  const handleImageUpdate = (data: Partial<InsertUploadedImage>) => {
    if (editingImage) {
      updateImageMutation.mutate({ id: editingImage.id, data });
    }
  };

  // Batch operations
  const handleBatchFeatured = (featured: boolean) => {
    batchUpdateMutation.mutate({ ids: selectedImages, updates: { featured } });
  };

  const handleBatchCategory = (category: string) => {
    batchUpdateMutation.mutate({ ids: selectedImages, updates: { category } });
  };

  const toggleImageSelection = (id: string) => {
    setSelectedImages(prev => 
      prev.includes(id) 
        ? prev.filter(imgId => imgId !== id)
        : [...prev, id]
    );
  };

  const categories = [
    'Healing Stones', 'Birthstones', 'Rare Specimens', 'Raw Crystals',
    'Tumbled Stones', 'Jewelry', 'Decorative', 'Collection Pieces'
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gemstone Image Gallery</h1>
          <p className="text-gray-600">
            Manage your gemstone photos with comprehensive details and metadata
          </p>
        </div>
        
        <div className="flex gap-2">
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Upload className="w-4 h-4 mr-2" />
                Upload Images
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Upload Gemstone Photos</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <ObjectUploader
                  maxNumberOfFiles={5}
                  maxFileSize={50 * 1024 * 1024} // 50MB
                  onGetUploadParameters={async () => {
                    const response = await fetch('/api/objects/upload', { method: 'POST' });
                    const data = await response.json();
                    return {
                      method: 'PUT' as const,
                      url: data.uploadURL
                    };
                  }}
                  onComplete={handleUploadComplete}
                >
                  <div className="flex flex-col items-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-lg">
                    <Upload className="w-8 h-8 text-gray-400" />
                    <span>Click to upload gemstone photos</span>
                    <span className="text-sm text-gray-500">Supports multiple files up to 50MB each</span>
                  </div>
                </ObjectUploader>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats and Filters */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Gem className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Images</p>
                <p className="text-2xl font-bold">{images.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Featured</p>
                <p className="text-2xl font-bold">
                  {images.filter((img: UploadedImage) => img.featured).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Products</p>
                <p className="text-2xl font-bold">
                  {images.filter((img: UploadedImage) => img.isProduct).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-2xl font-bold">
                  {images.reduce((sum: number, img: UploadedImage) => sum + (img.views || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name, description, tags, or origin..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="flex gap-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Batch Operations */}
      {selectedImages.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-medium">
                {selectedImages.length} image(s) selected
              </span>
              
              <Button
                size="sm"
                onClick={() => handleBatchFeatured(true)}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                <Star className="w-4 h-4 mr-1" />
                Feature
              </Button>
              
              <Button
                size="sm"
                onClick={() => handleBatchFeatured(false)}
                variant="outline"
              >
                Unfeature
              </Button>
              
              <Select onValueChange={handleBatchCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Set category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedImages([])}
              >
                Clear Selection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Images Grid/List */}
      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-square bg-gray-200 rounded-t-lg" />
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-3 bg-gray-200 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((image: UploadedImage) => (
            <ImageCard 
              key={image.id}
              image={image}
              selected={selectedImages.includes(image.id)}
              onSelect={() => toggleImageSelection(image.id)}
              onEdit={() => handleImageEdit(image)}
              onDelete={() => deleteImageMutation.mutate(image.id)}
              onConvertToProduct={() => convertToProductMutation.mutate(image.id)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {images.map((image: UploadedImage) => (
            <ImageListItem 
              key={image.id}
              image={image}
              selected={selectedImages.includes(image.id)}
              onSelect={() => toggleImageSelection(image.id)}
              onEdit={() => handleImageEdit(image)}
              onDelete={() => deleteImageMutation.mutate(image.id)}
              onConvertToProduct={() => convertToProductMutation.mutate(image.id)}
            />
          ))}
        </div>
      )}

      {/* Edit Image Dialog */}
      {editingImage && (
        <EditImageDialog
          image={editingImage}
          open={!!editingImage}
          onClose={() => setEditingImage(null)}
          onSave={handleImageUpdate}
          isLoading={updateImageMutation.isPending}
        />
      )}
    </div>
  );
}

// Image Card Component for Grid View
function ImageCard({ 
  image, 
  selected, 
  onSelect, 
  onEdit, 
  onDelete, 
  onConvertToProduct 
}: {
  image: UploadedImage;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onConvertToProduct: () => void;
}) {
  return (
    <Card className={`relative transition-all ${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="absolute top-2 left-2 z-10">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelect}
          className="w-4 h-4 rounded border-gray-300"
        />
      </div>

      {image.featured && (
        <div className="absolute top-2 right-2 z-10">
          <Badge className="bg-yellow-500 text-white">
            <Star className="w-3 h-3 mr-1" />
            Featured
          </Badge>
        </div>
      )}

      <div className="aspect-square overflow-hidden rounded-t-lg">
        <img
          src={image.imageUrl}
          alt={image.name}
          className="w-full h-full object-cover cursor-pointer"
          onClick={onEdit}
        />
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold truncate">{image.name}</h3>
            {image.isProduct && (
              <Badge variant="outline" className="text-green-600">
                <Package className="w-3 h-3 mr-1" />
                Product
              </Badge>
            )}
          </div>

          {image.description && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {image.description}
            </p>
          )}

          <div className="flex flex-wrap gap-1">
            {image.category && (
              <Badge variant="secondary">{image.category}</Badge>
            )}
            {image.origin && (
              <Badge variant="outline">
                <MapPin className="w-3 h-3 mr-1" />
                {image.origin}
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {image.views || 0}
            </span>
            {image.price && (
              <span className="font-medium text-green-600">
                ${(image.price / 100).toFixed(2)}
              </span>
            )}
          </div>

          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Edit3 className="w-3 h-3 mr-1" />
              Edit
            </Button>
            
            {!image.isProduct && image.price && (
              <Button 
                size="sm" 
                onClick={onConvertToProduct}
                className="bg-green-600 hover:bg-green-700"
              >
                <Package className="w-3 h-3 mr-1" />
                To Product
              </Button>
            )}
            
            <Button size="sm" variant="destructive" onClick={onDelete}>
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Image List Item Component for List View
function ImageListItem({ 
  image, 
  selected, 
  onSelect, 
  onEdit, 
  onDelete, 
  onConvertToProduct 
}: {
  image: UploadedImage;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onConvertToProduct: () => void;
}) {
  return (
    <Card className={`${selected ? 'ring-2 ring-blue-500' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <input
            type="checkbox"
            checked={selected}
            onChange={onSelect}
            className="w-4 h-4 rounded border-gray-300"
          />
          
          <img
            src={image.imageUrl}
            alt={image.name}
            className="w-16 h-16 object-cover rounded"
          />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold truncate">{image.name}</h3>
              {image.featured && <Star className="w-4 h-4 text-yellow-500" />}
              {image.isProduct && (
                <Badge variant="outline" className="text-green-600">Product</Badge>
              )}
            </div>
            
            <p className="text-sm text-gray-600 truncate">
              {image.description || 'No description'}
            </p>
            
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{image.category}</span>
              {image.origin && <span>{image.origin}</span>}
              <span>{image.views || 0} views</span>
              {image.price && (
                <span className="text-green-600 font-medium">
                  ${(image.price / 100).toFixed(2)}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Edit3 className="w-3 h-3" />
            </Button>
            
            {!image.isProduct && image.price && (
              <Button 
                size="sm" 
                onClick={onConvertToProduct}
                className="bg-green-600 hover:bg-green-700"
              >
                <Package className="w-3 h-3" />
              </Button>
            )}
            
            <Button size="sm" variant="destructive" onClick={onDelete}>
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Edit Image Dialog Component
function EditImageDialog({
  image,
  open,
  onClose,
  onSave,
  isLoading
}: {
  image: UploadedImage;
  open: boolean;
  onClose: () => void;
  onSave: (data: Partial<InsertUploadedImage>) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    name: image.name,
    description: image.description || '',
    price: image.price ? (image.price / 100).toString() : '',
    category: image.category || '',
    stock: image.stock,
    featured: image.featured,
    tags: image.tags || '',
    weight: image.weight || '',
    dimensions: image.dimensions || '',
    origin: image.origin || '',
    treatment: image.treatment || '',
    certification: image.certification || '',
    metaphysicalProperties: image.metaphysicalProperties || '',
    hardness: image.hardness || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data: Partial<InsertUploadedImage> = {
      ...formData,
      price: formData.price ? Math.round(parseFloat(formData.price) * 100) : null
    };

    onSave(data);
  };

  const categories = [
    'Healing Stones', 'Birthstones', 'Rare Specimens', 'Raw Crystals',
    'Tumbled Stones', 'Jewelry', 'Decorative', 'Collection Pieces'
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Gemstone Details</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="details">Specifications</TabsTrigger>
              <TabsTrigger value="meta">Metaphysical</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Detailed description of the gemstone..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <Label htmlFor="tags">Tags (comma-separated)</Label>
                  <Input
                    id="tags"
                    value={formData.tags}
                    onChange={(e) => setFormData({...formData, tags: e.target.value})}
                    placeholder="purple, rare, healing, chakra"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="stock"
                    checked={formData.stock}
                    onCheckedChange={(checked) => setFormData({...formData, stock: checked})}
                  />
                  <Label htmlFor="stock">In Stock</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="featured"
                    checked={formData.featured}
                    onCheckedChange={(checked) => setFormData({...formData, featured: checked})}
                  />
                  <Label htmlFor="featured">Featured</Label>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Weight</Label>
                  <Input
                    id="weight"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="2.5 carats"
                  />
                </div>
                
                <div>
                  <Label htmlFor="dimensions">Dimensions</Label>
                  <Input
                    id="dimensions"
                    value={formData.dimensions}
                    onChange={(e) => setFormData({...formData, dimensions: e.target.value})}
                    placeholder="15x10x8 mm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="origin">Origin</Label>
                  <Input
                    id="origin"
                    value={formData.origin}
                    onChange={(e) => setFormData({...formData, origin: e.target.value})}
                    placeholder="Brazil, Madagascar, etc."
                  />
                </div>
                
                <div>
                  <Label htmlFor="hardness">Hardness (Mohs Scale)</Label>
                  <Input
                    id="hardness"
                    value={formData.hardness}
                    onChange={(e) => setFormData({...formData, hardness: e.target.value})}
                    placeholder="7-7.5"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="treatment">Treatment</Label>
                <Input
                  id="treatment"
                  value={formData.treatment}
                  onChange={(e) => setFormData({...formData, treatment: e.target.value})}
                  placeholder="Natural, heat-treated, etc."
                />
              </div>

              <div>
                <Label htmlFor="certification">Certification</Label>
                <Input
                  id="certification"
                  value={formData.certification}
                  onChange={(e) => setFormData({...formData, certification: e.target.value})}
                  placeholder="GIA, AGL, certification details"
                />
              </div>
            </TabsContent>

            <TabsContent value="meta" className="space-y-4">
              <div>
                <Label htmlFor="metaphysicalProperties">Metaphysical Properties</Label>
                <Textarea
                  id="metaphysicalProperties"
                  value={formData.metaphysicalProperties}
                  onChange={(e) => setFormData({...formData, metaphysicalProperties: e.target.value})}
                  placeholder="Healing properties, chakra associations, spiritual meanings..."
                  rows={4}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}