import type { AxiosRequestConfig, AxiosError } from "axios";
import { api } from "./api";

export const customInstance = async <T>(
	config: AxiosRequestConfig,
	options?: AxiosRequestConfig
): Promise<T> => {
	const { data } = await api.request<T>({
		...config,
		...options
	});

	return data;
};

export type ErrorType<E> = AxiosError<E>;
export type BodyType<B> = B;
