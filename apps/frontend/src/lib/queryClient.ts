import { QueryClient } from "@tanstack/react-query";

// This needs to be a separate, centralized instance of the query client for the entire application because we need to empty the cache inside the api.ts file but we can't do that if it's initialized inside of main.tsx because then it'll only be accessible in hooks or components.
export const queryClient = new QueryClient();
