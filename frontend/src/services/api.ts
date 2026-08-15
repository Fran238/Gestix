// API Service para conectar con el backend .NET 8 Web API
const API_BASE_URL = 'http://localhost:5000/api';

export interface UserSession {
  id: number;
  fullName: string;
  email: string;
  role: string;
  canManageInventory: boolean;
  canAdjustStock: boolean;
  canManageWorkOrders: boolean;
  canManageQuotations: boolean;
  canManageInvoices: boolean;
  canManageClients: boolean;
  canManageUsers: boolean;
}

class ApiService {
  private token: string | null = localStorage.getItem('gestix_token');
  private currentUser: UserSession | null = localStorage.getItem('gestix_user')
    ? JSON.parse(localStorage.getItem('gestix_user')!)
    : null;

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  // Autenticación
  async login(email: string, password: string):Promise<{ success: boolean; message?: string; user?: UserSession }> {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Error al iniciar sesión' };
      }

      this.token = data.token;
      this.currentUser = data.user;
      localStorage.setItem('gestix_token', data.token);
      localStorage.setItem('gestix_user', JSON.stringify(data.user));

      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, message: 'No se pudo conectar con el servidor .NET. Verifique que esté iniciado.' };
    }
  }

  logout() {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem('gestix_token');
    localStorage.removeItem('gestix_user');
  }

  getCurrentUser(): UserSession | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return !!this.token && !!this.currentUser;
  }

  // Dashboard
  async getDashboardSummary() {
    const res = await fetch(`${API_BASE_URL}/dashboard/summary`, { headers: this.getHeaders() });
    return res.json();
  }

  // Inventarios
  async getProducts(search = '', category = '', lowStock = false) {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category && category !== 'Todos') params.append('category', category);
    if (lowStock) params.append('lowStock', 'true');

    const res = await fetch(`${API_BASE_URL}/inventory?${params.toString()}`, { headers: this.getHeaders() });
    return res.json();
  }

  async generateSku(category: string, name: string): Promise<{ sku: string }> {
    const res = await fetch(`${API_BASE_URL}/inventory/generate-sku?category=${encodeURIComponent(category)}&name=${encodeURIComponent(name)}`, {
      headers: this.getHeaders(),
    });
    return res.json();
  }

  async createProduct(product: any) {
    const res = await fetch(`${API_BASE_URL}/inventory`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(product),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al crear producto');
    return data;
  }

  async updateProduct(id: number, product: any) {
    const res = await fetch(`${API_BASE_URL}/inventory/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(product),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al actualizar');
    return data;
  }

  async adjustStock(productId: number, quantityChange: number, reason: string) {
    const res = await fetch(`${API_BASE_URL}/inventory/${productId}/adjust-stock`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        quantityChange,
        reason,
        changedBy: this.currentUser?.fullName || 'Usuario',
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al ajustar stock');
    return data;
  }

  async getStockLogs(productId: number) {
    const res = await fetch(`${API_BASE_URL}/inventory/${productId}/logs`, { headers: this.getHeaders() });
    return res.json();
  }

  async deleteProduct(id: number) {
    const res = await fetch(`${API_BASE_URL}/inventory/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return res.json();
  }

  // Recepción de Equipos / Work Orders
  async getWorkOrders(status = '', search = '') {
    const params = new URLSearchParams();
    if (status && status !== 'Todos') params.append('status', status);
    if (search) params.append('search', search);

    const res = await fetch(`${API_BASE_URL}/workorders?${params.toString()}`, { headers: this.getHeaders() });
    return res.json();
  }

  async createWorkOrder(order: any) {
    const res = await fetch(`${API_BASE_URL}/workorders`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(order),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al crear orden');
    return data;
  }

  async updateWorkOrder(id: number, order: any) {
    const res = await fetch(`${API_BASE_URL}/workorders/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(order),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al actualizar orden');
    return data;
  }

  async updateOrderStatus(id: number, status: string) {
    const res = await fetch(`${API_BASE_URL}/workorders/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(status),
    });
    return res.json();
  }

  // Clientes
  async getClients(search = '') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    const res = await fetch(`${API_BASE_URL}/clients?${params.toString()}`, { headers: this.getHeaders() });
    return res.json();
  }

  async getClientDetail(id: number) {
    const res = await fetch(`${API_BASE_URL}/clients/${id}`, { headers: this.getHeaders() });
    return res.json();
  }

  async createClient(client: any) {
    const res = await fetch(`${API_BASE_URL}/clients`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(client),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al registrar cliente');
    return data;
  }

  async updateClient(id: number, client: any) {
    const res = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(client),
    });
    return res.json();
  }

  // Cotizaciones
  async getQuotations(search = '', status = '') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status && status !== 'Todos') params.append('status', status);

    const res = await fetch(`${API_BASE_URL}/quotations?${params.toString()}`, { headers: this.getHeaders() });
    return res.json();
  }

  async createQuotation(quotation: any) {
    const res = await fetch(`${API_BASE_URL}/quotations`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(quotation),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al crear cotización');
    return data;
  }

  async updateQuotationStatus(id: number, status: string) {
    const res = await fetch(`${API_BASE_URL}/quotations/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(status),
    });
    return res.json();
  }

  // Facturación
  async getInvoices(search = '', paymentStatus = '') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (paymentStatus && paymentStatus !== 'Todos') params.append('paymentStatus', paymentStatus);

    const res = await fetch(`${API_BASE_URL}/invoices?${params.toString()}`, { headers: this.getHeaders() });
    return res.json();
  }

  async createInvoice(invoice: any) {
    const res = await fetch(`${API_BASE_URL}/invoices`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(invoice),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al generar factura');
    return data;
  }

  // Gestión de Usuarios y Permisos (Admin)
  async getUsers() {
    const res = await fetch(`${API_BASE_URL}/users`, { headers: this.getHeaders() });
    return res.json();
  }

  async createUser(user: any) {
    const res = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(user),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al crear usuario');
    return data;
  }

  async updateUser(id: number, user: any) {
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(user),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al actualizar usuario');
    return data;
  }

  async deleteUser(id: number) {
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al eliminar usuario');
    return data;
  }
}

export const api = new ApiService();
