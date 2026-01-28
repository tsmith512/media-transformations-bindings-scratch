
const wellShit = (why = "didn't say") => { return new Response(why, {status: 500})};

export default {
	async fetch(request: Request, env: Env, ctx): Promise<Response> {
		// For both /video and /frame , this video renders upside down:
		const input = await fetch('https://pub-9cf4bfca6e924401bd4ac87ca9174da6.r2.dev/journal.mp4');
		// Reference: https://scratchwork.tsmith.net/ renders correctly

		if (!input.ok) {
			return wellShit(`input fetch returned ${input.status}: ${input.statusText}`);
		} else if (input.body === null) {
			return wellShit("null body");
		}

		const action = new URL(request.url).pathname;

		const cases = {
			'/video': async (bytes: ReadableStream) => env.MEDIA
					.input(bytes)
					.transform({ width: 300 })
					.output({}) // <-- requires an object argument even when using defaults
					.response(),

			'/frame': async (bytes: ReadableStream) => env.MEDIA
					.input(bytes)
					.transform({ width: 500 })
					.output({ time: '10s', mode: 'frame' })
					.response(),
			'/audio': async (bytes: ReadableStream) => env.MEDIA
					.input(bytes)
					.transform({}) // <-- requires an object argument even when using defaults
					.output({ mode: 'audio'})
					.response(), // <-- why can't I seek this audio in the browser?
		};

		if (action in cases) {
			// @ts-ignore --- this is clever just let me do it.
			return await cases[action](input.body);
		} else {
			return wellShit(`Gimme a test case. Current path options: ${Object.keys(cases).join(', ')}`);
		}
	},
} satisfies ExportedHandler<Env>;
