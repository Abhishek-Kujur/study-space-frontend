import axios, {
	type AxiosInstance,
	type AxiosRequestConfig,
	type InternalAxiosRequestConfig,
} from 'axios';

const TOKEN_KEY = 'lms_token';

export class ApiClient {
	private readonly api: AxiosInstance;

	constructor() {
		this.api = axios.create({
			baseURL:
				process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
		});

		this.api.interceptors.request.use(
			(config: InternalAxiosRequestConfig) => {
				if (typeof window !== 'undefined') {
					const token = window.localStorage.getItem(TOKEN_KEY);
					if (token) config.headers.Authorization = `Bearer ${token}`;
				}
				return config;
			},
		);
	}

	async get<T = unknown>(
		url: string,
		config?: AxiosRequestConfig,
	): Promise<T> {
		const res = await this.api.get<T>(url, config);
		return res.data;
	}

	async post<T = unknown>(
		url: string,
		data?: unknown,
		config?: AxiosRequestConfig,
	): Promise<T> {
		const res = await this.api.post<T>(url, data, config);
		return res.data;
	}

	async put<T = unknown>(
		url: string,
		data?: unknown,
		config?: AxiosRequestConfig,
	): Promise<T> {
		const res = await this.api.put<T>(url, data, config);
		return res.data;
	}

	async patch<T = unknown>(
		url: string,
		data?: unknown,
		config?: AxiosRequestConfig,
	): Promise<T> {
		const res = await this.api.patch<T>(url, data, config);
		return res.data;
	}

	async delete<T = unknown>(
		url: string,
		config?: AxiosRequestConfig,
	): Promise<T> {
		const res = await this.api.delete<T>(url, config);
		return res.data;
	}
}

export const api = new ApiClient();
