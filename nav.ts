import {
  LayoutDashboard, ShoppingCart, Coffee, Tags, Users, ReceiptText, Boxes, BarChart3, Wallet, UserCog, CreditCard, Settings,
} from "lucide-react";

export const ALL = ["ADMIN", "MANAGER", "CASHIER", "BARISTA"];
export const MGMT = ["ADMIN", "MANAGER"];

export const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ALL },
  { href: "/pos", label: "Sales / POS", icon: ShoppingCart, roles: ALL },
  { href: "/products", label: "Products", icon: Coffee, roles: MGMT },
  { href: "/categories", label: "Categories", icon: Tags, roles: MGMT },
  { href: "/customers", label: "Customers", icon: Users, roles: ALL },
  { href: "/orders", label: "Orders", icon: ReceiptText, roles: ALL },
  { href: "/inventory", label: "Inventory", icon: Boxes, roles: MGMT },
  { href: "/reports", label: "Reports", icon: BarChart3, roles: MGMT },
  { href: "/expenses", label: "Expenses", icon: Wallet, roles: MGMT },
  { href: "/employees", label: "Employees", icon: UserCog, roles: ["ADMIN"] },
  { href: "/payments", label: "Payment", icon: CreditCard, roles: ["ADMIN"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["ADMIN"] },
];

export function canAccess(path: string, role: string) {
  const item = NAV.find((n) => path === n.href || path.startsWith(n.href + "/"));
  return !item || item.roles.includes(role);
}
