import Link from "next/link"

import { Container } from "@/components/container"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <Container className="flex flex-col gap-4 py-24">
      <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
        404
      </p>
      <h1 className="font-serif text-4xl tracking-tight md:text-6xl">
        That page is not on the bench.
      </h1>
      <p className="max-w-md text-muted-foreground">
        The link does not match a page on this site.
      </p>
      <Link href="/" className={buttonVariants({ className: "w-fit" })}>
        Back home
      </Link>
    </Container>
  )
}
