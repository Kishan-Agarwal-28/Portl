import "dotenv/config";
import { env } from "@env";
import fastifyCors from "@fastify/cors";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fastify";
import { RequestHeadersPlugin } from "@orpc/server/plugins";
import { fromNodeHeaders } from "better-auth/node";
import Fastify from "fastify";
import { auth } from "@/lib/auth";
import { router } from "@/routes";
import { logger } from "@/utils/logger";
import { sendEmail } from "@/services/emails/sendEmail";
const handler = new RPCHandler(router, {
	plugins: [new RequestHeadersPlugin()],
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
});

const app = Fastify({
	loggerInstance:logger
});
app.register(fastifyCors, {
	origin: env.CLIENT_ORIGIN,
	methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
	allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
	credentials: true,
	maxAge: 86400,
});

app.addContentTypeParser("*", (_, __, done) => {
	// Fully utilize oRPC feature by allowing any content type
	// And let oRPC parse the body manually by passing `undefined`
	done(null, undefined);
});

app.all("/rpc/*", async (req, reply) => {
	const { matched } = await handler.handle(req, reply, {
		prefix: "/rpc",
		context: {},
	});

	if (!matched) {
		reply.status(404).send("Not found");
	}
});
app.route({
	method: ["GET", "POST"],
	url: "/api/auth/*",
	async handler(request, reply) {
		try {
			const url = new URL(request.url, `http://${request.headers.host}`);
			const headers = fromNodeHeaders(request.headers);
			const req = new Request(url.toString(), {
				method: request.method,
				headers,
				...(request.body ? { body: JSON.stringify(request.body) } : {}),
			});
			const response = await auth.handler(req);
			reply.status(response.status);
			response.headers.forEach((value, key) => {
				reply.header(key, value);
			});
			return reply.send(response.body ? await response.text() : null);
		} catch (error) {
			app.log.error(error, ": Authentication Error");
			return reply.status(500).send({
				error: "Internal authentication error",
				code: "AUTH_FAILURE",
			});
		}
	},
});
app.route({
	method: ["GET", "POST"],
	url: "/api/emails/send",
	handler: sendEmail,
})
app.listen({ port: env.PORT, host: "0.0.0.0" }, async (err) => {
	app.log.info(`Server listening on port ${env.PORT}`);
	if (err) {
		app.log.error(err);
	}
});

export type App = typeof app;

export default app;