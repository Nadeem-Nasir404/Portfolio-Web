import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { DiscordIcon, discordButton } from "@/components/discord-icon"
import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { buttonVariants } from "@/components/ui/button"
import { faq, labOfferings, links, site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "The Alpha Lab",
  description:
    "The Alpha Lab is Nad's free Discord for 1000+ traders. No paid course. Join from here.",
  path: "/lab",
})

export default function LabPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow={site.brand} title="A free room for the work.">
        {site.communityLabel} traders. Discord is the front door. There is no
        paid course on this site.
      </PageHeader>

      <div className="flex flex-col gap-16">
        <ul className="grid gap-4 md:grid-cols-3">
          {labOfferings.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 surface rounded-2xl p-6"
            >
              <h2 className="font-serif text-2xl">{item.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>

        <div className="relative flex flex-col gap-4 overflow-hidden surface rounded-3xl px-6 py-10 md:px-10">
          <div aria-hidden className="zone-glow pointer-events-none absolute inset-0" />
          <h2 className="font-serif text-3xl tracking-tight md:text-4xl">
            Join {site.brand}
          </h2>
          <p className="max-w-xl text-muted-foreground">
            The invite is public. If you would rather talk to me directly, my X
            messages are open too.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={links.discord}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-12 gap-2 px-6 text-base",
                discordButton,
              )}
            >
              <DiscordIcon className="size-5" />
              Join the Discord
            </a>
            <a
              href={links.x}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className: "min-h-11 px-4",
              })}
            >
              @{site.handle} on X
            </a>
          </div>
        </div>

        <section className="flex max-w-2xl flex-col gap-4">
          <h2 className="font-serif text-3xl tracking-tight">Questions</h2>
          <Accordion type="single" collapsible>
            {faq.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>
                  <p>{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </Container>
  )
}
