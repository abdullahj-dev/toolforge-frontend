import Hero from '@/components/home/Hero'
import ToolsPreview from '@/components/home/ToolsPreview'
import HowItWorks from '@/components/home/HowItWorks'
import PricingTeaser from '@/components/home/PricingTeaser'
import CTASection from '@/components/home/CTASection'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <ToolsPreview />
      <HowItWorks />
      <PricingTeaser />
      <CTASection />
    </main>
  )
}