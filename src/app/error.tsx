"use client"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/container"

export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <Container className="flex flex-col gap-4 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">
        This page did not load.
      </h1>
      <p className="max-w-md text-muted-foreground">
        Try it again. If it keeps failing, the Discord and X links in the
        footer still work.
      </p>
      <Button type="button" className="w-fit" onClick={() => reset()}>
        Try again
      </Button>
    </Container>
  )
}
