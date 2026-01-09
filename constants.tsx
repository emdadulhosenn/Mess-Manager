
import React from 'react';
import { 
  Home, 
  Users, 
  CreditCard, 
  Settings, 
  Utensils, 
  ShoppingCart, 
  Wallet,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Cloud,
  CloudOff,
  Share2,
  RefreshCw,
  Link as LinkIcon,
  CalendarDays
} from 'lucide-react';

export const ICONS = {
  Home: <Home className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Costs: <CreditCard className="w-5 h-5" />,
  Settings: <Settings className="w-5 h-5" />,
  Meal: <Utensils className="w-5 h-5" />,
  Bazar: <ShoppingCart className="w-5 h-5" />,
  Total: <Wallet className="w-5 h-5" />,
  Menu: <Menu className="w-6 h-6" />,
  X: <X className="w-6 h-6" />,
  Left: <ChevronLeft className="w-5 h-5" />,
  Right: <ChevronRight className="w-5 h-5" />,
  Plus: <Plus className="w-5 h-5" />,
  Trash: <Trash2 className="w-4 h-4 text-red-500" />,
  Cloud: <Cloud className="w-5 h-5" />,
  CloudOff: <CloudOff className="w-5 h-5" />,
  Share: <Share2 className="w-5 h-5" />,
  Sync: <RefreshCw className="w-4 h-4" />,
  Link: <LinkIcon className="w-4 h-4" />,
  Calendar: <CalendarDays className="w-5 h-5" />
};

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

export const STORAGE_KEY = 'MESS_MANAGER_DATA_V1';
export const CLOUD_STORAGE_KEY = 'MESS_MANAGER_CLOUD_ID';
// Using a public JSON bin service for demonstration. 
export const API_BASE = 'https://api.jsonbin.io/v3/b';
