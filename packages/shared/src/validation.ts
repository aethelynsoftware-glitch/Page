import { z } from "zod";

// These schemas also run in browsers that prohibit dynamic code evaluation.
z.config({ jitless: true });

export { z };
