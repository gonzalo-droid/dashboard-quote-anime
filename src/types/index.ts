export type Category =
  | "motivación"
  | "lucha"
  | "tristeza"
  | "amor"
  | "amistad"
  | "reflexión"
  | "soledad"
  | "sacrificio"
  | "esperanza"
  | "orgullo";

export interface Quote {
  id: string;
  anime: string;
  author: string;
  quote: string;
  categories: Category[] | null;
  imageUrl: string | null;
}

export type QuoteFormData = Omit<Quote, "id">;

export interface QuoteFilters {
  search: string;
  anime: string;
  categories: Category[];
}

export type SortField = "anime" | "author" | "quote";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
}
