import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { type Product } from "@/lib/types";
import { ProductImageManager } from "../components/ProductImageManager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProductForImages, setSelectedProductForImages] = useState<Product | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: isLoggedIn,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const response = await apiRequest("POST", "/api/admin/login", credentials);
      return response.json();
    },
    onSuccess: () => {
      setIsLoggedIn(true);
      toast({
        title: "Success",
        description: "Logged in successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const addProductMutation = useMutation({
    mutationFn: async (productData: any) => {
      const response = await apiRequest("POST", "/api/products", productData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setShowAddProduct(false);
      toast({
        title: "Success",
        description: "Product added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add product",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Product> }) => {
      const response = await apiRequest("PATCH", `/api/products/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setEditingProduct(null);
      toast({
        title: "Success",
        description: "Product updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update product",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await apiRequest("DELETE", `/api/products/${productId}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Success",
        description: "Product deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ username, password });
  };

  const handleStockToggle = (productId: string, currentStock: boolean) => {
    updateProductMutation.mutate({
      id: productId,
      updates: { stock: !currentStock },
    });
  };

  const ProductForm = ({ product, onSubmit, isEditing = false }: {
    product?: Product;
    onSubmit: (data: any) => void;
    isEditing?: boolean;
  }) => {
    const [formData, setFormData] = useState({
      name: product?.name || "",
      description: product?.description || "",
      price: product ? (product.price / 100).toString() : "",
      imageUrl: product?.imageUrl || "",
      category: product?.category || "",
      stock: product?.stock ?? true,
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit({
        ...formData,
        price: Math.round(parseFloat(formData.price) * 100), // Convert to cents
      });
    };

    const categories = ["Healing Stones", "Birthstones", "Rare Specimens", "Raw Crystals"];

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Product Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Amethyst Crystal"
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed description of the gemstone, its properties, origin, etc."
            rows={4}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Price (USD)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              max="999.99"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="29.99"
              required
            />
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="imageUrl">Image URL</Label>
          <Input
            id="imageUrl"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            placeholder="/attached_assets/your-image.png"
            required
          />
          <p className="text-xs text-brown opacity-60 mt-1">
            Upload your image to attached_assets folder and reference it here
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="stock"
            checked={formData.stock}
            onCheckedChange={(checked) => setFormData({ ...formData, stock: checked })}
          />
          <Label htmlFor="stock">In Stock</Label>
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="submit" className="bg-gold hover:bg-bronze text-white">
            {isEditing ? "Update Product" : "Add Product"}
          </Button>
        </div>
      </form>
    );
  };

  if (!isLoggedIn) {
    return (
      <Layout>
        <div className="min-h-screen bg-beige flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center text-2xl font-serif text-brown">
                Admin Login
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gold hover:bg-bronze text-white"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? "Logging in..." : "Login"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-beige py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-4xl font-serif font-bold text-brown mb-2">Admin Dashboard</h1>
            <p className="text-brown opacity-70">Manage your gemstone inventory and photo galleries</p>
          </div>

          <Tabs defaultValue="products" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="products">Product Management</TabsTrigger>
              <TabsTrigger value="images">Photo Galleries</TabsTrigger>
            </TabsList>

            <TabsContent value="products">
            {/* Original product management content */}

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                    <i className="fas fa-box text-green-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="text-brown opacity-70">Total Products</p>
                    <p className="text-2xl font-bold text-brown">{products?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                    <i className="fas fa-check-circle text-blue-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="text-brown opacity-70">In Stock</p>
                    <p className="text-2xl font-bold text-brown">
                      {products?.filter(p => p.stock).length || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
                    <i className="fas fa-exclamation-triangle text-red-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="text-brown opacity-70">Out of Stock</p>
                    <p className="text-2xl font-bold text-brown">
                      {products?.filter(p => !p.stock).length || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Product Management */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-brown">Product Inventory</CardTitle>
                <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
                  <DialogTrigger asChild>
                    <Button className="bg-gold hover:bg-bronze text-white">
                      <i className="fas fa-plus mr-2"></i>Add New Product
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-brown">Add New Product</DialogTitle>
                    </DialogHeader>
                    <ProductForm onSubmit={(data) => addProductMutation.mutate(data)} />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-brown opacity-70">Loading products...</p>
                </div>
              ) : products?.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-brown opacity-70">No products found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {products?.map((product) => (
                    <div key={product.id} className="p-4 border border-beige rounded-lg bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-brown text-lg">{product.name}</h4>
                            <p className="text-sm text-brown opacity-70 mb-1">{product.category}</p>
                            <p className="text-sm text-brown opacity-80 mb-2 line-clamp-2">{product.description}</p>
                            <p className="font-bold text-gold text-lg">${(product.price / 100).toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <Badge variant={product.stock ? "default" : "destructive"} className="mb-2">
                            {product.stock ? "In Stock" : "Out of Stock"}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-beige">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <Label htmlFor={`stock-${product.id}`} className="text-sm">
                              Stock Status:
                            </Label>
                            <Switch
                              id={`stock-${product.id}`}
                              checked={product.stock}
                                onCheckedChange={() => handleStockToggle(product.id, product.stock)}
                              disabled={updateProductMutation.isPending}
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Dialog open={editingProduct?.id === product.id} onOpenChange={(open) => !open && setEditingProduct(null)}>
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingProduct(product)}
                                className="text-brown border-brown hover:bg-beige"
                              >
                                <i className="fas fa-edit mr-1"></i>Edit
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="text-brown">Edit Product</DialogTitle>
                              </DialogHeader>
                              <ProductForm 
                                product={product}
                                onSubmit={(data) => updateProductMutation.mutate({ id: product.id, updates: data })}
                                isEditing={true}
                              />
                            </DialogContent>
                          </Dialog>
                          
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="text-red-600 border-red-300 hover:bg-red-50"
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
                                deleteProductMutation.mutate(product.id);
                              }
                            }}
                          >
                            <i className="fas fa-trash mr-1"></i>Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
            </TabsContent>

            <TabsContent value="images">
              {/* Photo Gallery Management */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-brown">Photo Gallery Management</CardTitle>
                  <p className="text-brown opacity-70">
                    Select a product to manage its photo gallery
                  </p>
                </CardHeader>
                <CardContent>
                  {!selectedProductForImages ? (
                    <div className="space-y-4">
                      <p className="text-center text-brown opacity-60">
                        Choose a product to manage its photos
                      </p>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {products?.map((product) => (
                          <Card 
                            key={product.id} 
                            className="cursor-pointer hover:shadow-lg transition-shadow"
                            onClick={() => setSelectedProductForImages(product)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <img 
                                  src={product.imageUrl} 
                                  alt={product.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                                <div>
                                  <h3 className="font-medium text-brown">{product.name}</h3>
                                  <p className="text-sm text-brown opacity-60">{product.category}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img 
                            src={selectedProductForImages.imageUrl} 
                            alt={selectedProductForImages.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div>
                            <h3 className="font-medium text-brown">{selectedProductForImages.name}</h3>
                            <p className="text-sm text-brown opacity-60">{selectedProductForImages.category}</p>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          onClick={() => setSelectedProductForImages(null)}
                          className="text-brown border-brown"
                        >
                          ← Back to Products
                        </Button>
                      </div>
                      
                      <ProductImageManager 
                        productId={selectedProductForImages.id}
                        productName={selectedProductForImages.name}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
