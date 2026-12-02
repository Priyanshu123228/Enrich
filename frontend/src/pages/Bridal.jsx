import SEO from '../components/common/SEO';
import BridalShowcase from '../components/bridal/BridalShowcase';

export default function Bridal() {
  return (
    <div className="pt-2 sm:pt-4">
      <SEO
        title="Royal Bridal Makeup Studio Sikar | Enrich Ladies Beauty Parlor"
        description="Luxury Rajasthani bridal makeup, HD airbrush bridal packages, poshak draping, and jewelry setting by Lead Cosmetologist Anu Saini at Enrich Sikar."
        url="/bridal"
      />
      <BridalShowcase isEmbedded={false} />
    </div>
  );
}
