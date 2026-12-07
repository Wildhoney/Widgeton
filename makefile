.PHONY: checks unit typecheck lint fmt
unit:
	pnpm test
typecheck:
	pnpm typecheck
lint:
	pnpm lint
fmt:
	pnpm fmt
checks:
	pnpm fmt:check
	pnpm check:structure
	pnpm lint
	pnpm typecheck
	pnpm test
