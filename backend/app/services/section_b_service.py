import json
import os
from pathlib import Path

class SectionBService:
    def __init__(self):
        # Base path for section_b data
        self.data_dir = Path(__file__).parent.parent / 'data' / 'section_b'

    def _load_json(self, filename):
        """Helper to load JSON files from the data directory"""
        file_path = self.data_dir / filename
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading {filename}: {e}")
            return None

    def get_all_filieres(self):
        """Get summary of all 3 healthcare pathways"""
        ids = ['public', 'private', 'reimbursement']
        filieres = []
        
        # Load comparison data for dynamic ratings
        comparison_data = self._load_json('comparison.json')
        scores = comparison_data.get('comparison', {}).get('scores', {}) if comparison_data else {}
        
        for fid in ids:
            filename = f"filiere_{'privee' if fid == 'private' else 'publique' if fid == 'public' else 'remboursement'}.json"
            data = self._load_json(filename)
            
            if data:
                # Get ratings from comparison or default to 0
                f_scores = scores.get(fid, {})
                
                filieres.append({
                    "id": data["id"],
                    "name": data["name"],
                    "name_ar": data.get("name_ar"),
                    "tagline": data.get("tagline"),
                    "icon": data.get("best_for", {}).get("icon"),
                    # Map profiles -> best_for_summary for frontend compatibility
                    "best_for_summary": data.get("best_for", {}).get("profiles", []),
                    "cost_rating": f_scores.get("cout", 0),
                    "freedom_rating": f_scores.get("liberte", 0),
                    "simplicity_rating": f_scores.get("simplicite", 0)
                })
        
        return {
            "total": len(filieres),
            "filieres": filieres
        }

    def get_filiere_detail(self, filiere_id):
        """Get detailed info for a specific filière"""
        filename = f"filiere_{'privee' if filiere_id == 'private' else 'publique' if filiere_id == 'public' else 'remboursement'}.json"
        return self._load_json(filename)

    def compare_filieres(self):
        """Get comparison data for all filières"""
        return self._load_json('comparison.json')

    def recommend_filiere(self, answers):
        """
        Recommend a filière based on user answers
        """
        budget = answers.get('budget', 'moderate')
        preference = answers.get('preference', 'no_preference')
        can_advance = answers.get('can_advance_money', False)
        priority = answers.get('priority', 'simplicity')

        # Logic Decision Tree
        primary = 'private' # Default fallback
        reasoning = ""

        # Constraint 1: Financial Capacity
        if not can_advance:
            # Cannot advance money -> Public or Private (Tiers payant)
            # Reimbursement is explicitly disqualified
            if budget == 'limited' or priority == 'cost' or preference == 'public':
                primary = 'public'
                reasoning = "Comme vous préférez éviter l'avance de frais et que vous privilégiez votre budget, la Filière Publique est le choix le plus sûr. Vous ne payez qu'un ticket modérateur minimal."
            else:
                primary = 'private'
                reasoning = "La Filière Privée est la plus adaptée. Vous évitez les paiements initiaux lourds du système de remboursement grâce au Tiers Payant, tout en accédant aux soins privés."
        
        elif priority == 'freedom':
            # Priority Freedom + Can Advance -> Reimbursement
            primary = 'reimbursement'
            reasoning = "Pour vous, la liberté de choix est primordiale. Le Système de Remboursement vous permet de consulter N'IMPORTE QUEL médecin (conventionné), vous offrant un contrôle total sur votre parcours de soins."
        
        elif priority == 'cost':
            primary = 'public'
            reasoning = "Pour minimiser vos dépenses, la Filière Publique est imbattable. Elle offre les coûts les plus bas pour les consultations et les médicaments."

        elif priority == 'simplicity':
            if budget == 'limited' or preference == 'public':
                primary = 'public'
                reasoning = "Le système de santé public est simple et peu coûteux. Vous vous rendez à l'hôpital, payez une petite contribution, et tout est pris en charge."
            else:
                primary = 'private'
                reasoning = "La Filière Privée offre une expérience simple et coordonnée. Votre médecin de famille gère votre dossier et la CNAM paie l'essentiel directement."
        
        else:
            # Default logic based on budget/preference
            if preference == 'public':
                 primary = 'public'
                 reasoning = "Basé sur votre préférence pour le secteur public."
            elif preference == 'private':
                 primary = 'private'
                 reasoning = "Basé sur votre préférence pour le secteur privé."
            else:
                # Balanced profile
                primary = 'private'
                reasoning = "La Filière Privée offre le meilleur compromis entre coût, qualité et simplicité pour votre profil."

        # Fetch basic details for the recommended filière
        detail = self.get_filiere_detail(primary)
        
        return {
            "recommendation": {
                "primary": primary,
                "name": detail.get("name") if detail else primary.capitalize(),
                "reasoning": reasoning,
                "confidence": "high"
            },
            "summary": detail.get("tagline") if detail else ""
        }

    def calculate_pathway_costs(self, scenario):
        """
        Calculate estimated costs across pathways for a given scenario
        Scenario includes: consultation_type (general/specialist), includes_analyses, includes_medications
        """
        cons_type = scenario.get('consultation_type', 'general')
        has_analysis = scenario.get('includes_analyses', False)
        has_meds = scenario.get('includes_medications', False)

        # Baseline estimates (averages)
        # Public: Ticket moderator is fixed/low
        # Private: 20% ticket moderator on convention rates
        # Reimbursement: Pay 100%, get back ~80% according to rates (capped)

        results = {
            "public": {
                "name": "Filière Publique",
                "estimated_you_pay": 2 if cons_type == 'general' else 4,
                "explanation": "Fixed ticket moderator. Very accessible."
            },
            "private": {
                "name": "Filière Privée",
                "estimated_you_pay": 5 if cons_type == 'general' else 10,
                "explanation": "20% of the conventional rate paid at the desk."
            },
            "reimbursement": {
                "name": "Remboursement",
                "estimated_you_pay": 15 if cons_type == 'general' else 25,
                "explanation": "You pay full price (e.g. 25-45 DT) and get reimbursed later, typically leaving 20-30% as your share."
            }
        }

        # Add mock additions for analysis/meds if included in scenario
        if has_analysis:
            results["public"]["estimated_you_pay"] += 2
            results["private"]["estimated_you_pay"] += 15
            results["reimbursement"]["estimated_you_pay"] += 25
        
        if has_meds:
            results["public"]["estimated_you_pay"] += 5
            results["private"]["estimated_you_pay"] += 10
            results["reimbursement"]["estimated_you_pay"] += 20

        return {
            "scenario": scenario,
            "cost_comparison": results
        }

# Singleton instance
section_b_service = SectionBService()
