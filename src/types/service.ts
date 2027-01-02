// Service types used by service browsing and admin service management.

export type Service = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  durationMinutes: number;
  image: string;
};

// Fields entered on the admin Add Service / Edit Service form.
export type ServiceFormData = {
  name: string;
  description: string;
  category: string;
  price: number;
  durationMinutes: number;
  image: string;
};
