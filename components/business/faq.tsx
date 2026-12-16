import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { faqs } from "./content"
import { SectionHeading } from "./section-heading"

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 py-24" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-3xl px-6">
        <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions people ask" />
        <Accordion type="single" collapsible className="rounded-lg border border-border bg-card px-6">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`faq-${index}`} className="border-border">
              <AccordionTrigger className="text-base text-foreground">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
