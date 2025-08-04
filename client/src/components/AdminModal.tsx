import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AdminModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AdminModal({ open, onOpenChange }: AdminModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "Nigel_Yrn" && password === "Qwezx123@#") {
      // Redirect to admin page
      window.location.href = "/admin";
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif font-bold text-brown text-center">
            Admin Access
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <Label htmlFor="admin-username">Username</Label>
            <Input
              id="admin-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1"
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-gold text-white hover:bg-bronze font-semibold"
          >
            <i className="fas fa-sign-in-alt mr-2"></i>Access Admin Panel
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
