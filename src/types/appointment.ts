// Appointment and booking types used by customers and admins.

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type Appointment = {
  id: string;
  customerId: string;
  serviceId: string;
  date: string;
  timeSlot: string;
  status: AppointmentStatus;
};

// Fields entered in the customer booking form.
export type BookingFormData = {
  serviceId: string;
  date: string;
  timeSlot: string;
  notes: string;
};
