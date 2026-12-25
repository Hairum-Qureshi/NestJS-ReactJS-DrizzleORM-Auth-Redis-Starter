import { defineConfig } from "orval";

export default defineConfig({
	api: {
		input: {
			target: "http://localhost:3000/api-json",
			filters: {
				mode: "exclude",
				tags: ["auth"]
			}
		},
		output: {
			mode: "tags-split",
			target: "./src/api/generated/endpoints.ts",
			schemas: "./src/api/generated/models",
			client: "react-query",
			override: {
				mutator: {
					path: "./src/lib/mutator.ts",
					name: "customInstance"
				}
			}
		}
	}
});
