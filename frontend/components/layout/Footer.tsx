import * as React from "react"
import Link from "next/link"
import Container from '@/components/layout/Container';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-white font-bold">
                C
              </div>
              <span className="text-xl font-bold text-primary">CNAM Info</span>
            </div>
            <p className="text-sm text-muted-foreground w-[90%]">
              Plateforme d'information et de services pour les assurés sociaux en Tunisie.
              Simplifiez vos démarches et comprenez vos droits.
            </p>
          </div>
          
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Navigation</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/section-a" className="hover:text-primary transition-colors">Comprendre la CNAM</Link></li>
              <li><Link href="/section-b" className="hover:text-primary transition-colors">Vos Filières</Link></li>
              <li><Link href="/section-c" className="hover:text-primary transition-colors">Services Médicaux</Link></li>
              <li><Link href="/section-d" className="hover:text-primary transition-colors">Médicaments</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Services</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/section-e" className="hover:text-primary transition-colors">Carte des Prestataires</Link></li>
              <li><Link href="/section-b/calculator" className="hover:text-primary transition-colors">Simulateur de Coûts</Link></li>
              <li><Link href="/section-f" className="hover:text-primary transition-colors">Documents & Formulaires</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Suivi des Dossiers</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>Numéro Vert: 80 100 295</li>
              <li>Email: brc@cnam.nat.tn</li>
              <li>Adresse: 12 Rue Abou Hamed El Ghazali, Montplaisir 1073 Tunis</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} CNAM Info. Tous droits réservés.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-primary transition-colors">Conditions d'utilisation</Link>
            <Link href="#" className="hover:text-primary transition-colors">Politique de confidentialité</Link>
          </div>
        </div>
      </Container>
    </footer>
  )
}
