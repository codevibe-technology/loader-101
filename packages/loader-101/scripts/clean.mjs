#!/usr/bin/env node
// Removes dist before a build. tsup runs its two configs in parallel, so neither may clean.
import { rmSync } from 'node:fs';

rmSync(new URL('../dist', import.meta.url), { recursive: true, force: true });
