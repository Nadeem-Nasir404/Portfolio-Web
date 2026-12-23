import { Container } from "@/components/container"
import { PageHeader } from "@/components/page-header"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { links, site } from "@/content/site"
import { createMetadata } from "@/lib/metadata"

export const metadata = createMetadata({
  title: "Contact",
  description:
    "Prop firm partnerships with NadXBT. He prefers a text: X direct message or The Alpha Lab Discord.",
  path: "/contact",
})

const channels = [
  {
    id: "x",
    title: "X direct message",
    detail: `Preferred. Message @${site.handle}. Blue verified, ${site.followersLabel} followers.`,
    href: links.xDm,
    action: "Open an X message",
  },
  {
    id: "discord",
    title: "Discord",
    detail: `${site.brand} is the other door. The invite is free and public.`,
    href: links.discord,
    action: "Join the Discord",
  },
] as const

export default function ContactPage() {
  return (
    <Container className="pb-20">
      <PageHeader eyebrow="Contact" title="Text, not a form.">
        Prop firm partnerships are welcome in writing. There is no contact form
        and no inbox on this site.
      </PageHeader>

      <div className="flex flex-col gap-8">
        <ul className="grid gap-4 md:grid-cols-2">
          {channels.map((channel) => (
            <li key={channel.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>
                    <h2>{channel.title}</h2>
                  </CardTitle>
                  <CardDescription>{channel.detail}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Opens in a new tab.
                  </p>
                </CardContent>
                <CardFooter>
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ className: "min-h-11 w-full sm:w-auto" })}
                  >
                    {channel.action}
                  </a>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>

        <section className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-2xl font-semibold">For prop firm BDs</h2>
          <p className="leading-relaxed text-muted-foreground">
            Say who the firm is and what the partnership is. The public tier
            list is ranked on rules, payouts, and transparency, so those are
            the useful details. The code in use today is {site.referralCode}.
            Profile:{" "}
            <a
              href={links.x}
              className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4 hover:text-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              @{site.handle}
            </a>
            .
          </p>
        </section>
      </div>
    </Container>
  )
}
