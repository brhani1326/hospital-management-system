import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8081/api',
});

// Attach token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If token expires, redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);

// Patients
export const getPatients = () => API.get('/patients');
export const getPatient = (id) => API.get(`/patients/${id}`);
export const createPatient = (data) => API.post('/patients', data);
export const updatePatient = (id, data) => API.put(`/patients/${id}`, data);
export const deletePatient = (id) => API.delete(`/patients/${id}`);
export const countPatients = () => API.get('/patients/count');

// Doctors
export const getDoctors = () => API.get('/doctors');
export const getDoctor = (id) => API.get(`/doctors/${id}`);
export const createDoctor = (data) => API.post('/doctors', data);
export const updateDoctor = (id, data) => API.put(`/doctors/${id}`, data);
export const deleteDoctor = (id) => API.delete(`/doctors/${id}`);
export const countDoctors = () => API.get('/doctors/count');

// Appointments
export const getAppointments = () => API.get('/appointments');
export const createAppointment = (data) => API.post('/appointments', data);
export const updateAppointmentStatus = (id, status) => API.put(`/appointments/${id}/status?status=${status}`);
export const deleteAppointment = (id) => API.delete(`/appointments/${id}`);
export const countAppointments = () => API.get('/appointments/count');

// Bills
export const getBills = () => API.get('/bills');
export const createBill = (data) => API.post('/bills', data);
export const markBillPaid = (id) => API.put(`/bills/${id}/pay`);
export const deleteBill = (id) => API.delete(`/bills/${id}`);
export const countBills = () => API.get('/bills/count');

export default API;
