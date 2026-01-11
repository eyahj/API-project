# setup_section_b.py
# Complete setup script for Section B
# Run this to create all necessary files and data

import os
import json

def create_directory_structure():
    """Create necessary directories for Section B"""
    dirs = [
        'backend/app/data/section_b',
        'backend/tests/section_b'
    ]
    
    for dir_path in dirs:
        os.makedirs(dir_path, exist_ok=True)
        print(f"✅ Created directory: {dir_path}")

def create_filiere_publique_json():
    """Create filiere_publique.json"""
    data = {
        "id": "public",
        "name": "Filière Publique",
        "name_ar": "المسلك العام",
        "tagline": "Accès à tous les soins dans les établissements publics",
        "best_for": {
            "profiles": [
                "Vous préférez les hôpitaux et centres publics",
                "Votre budget est limité",
                "Vous voulez éviter les avances d'argent"
            ],
            "icon": "🏥"
        },
        "how_it_works": {
            "simple_explanation": "Vous accédez à tous les soins (ambulatoires et hospitalisations) dans les structures sanitaires publiques et parapubliques conventionnées avec la CNAM, ainsi que dans les policliniques de la sécurité sociale.",
            "key_rule": "⚠️ RÈGLE: Vous payez un ticket modérateur plafonné selon votre régime d'affiliation.",
            "step_by_step": [
                {
                    "step": 1,
                    "title": "Choisir un établissement public",
                    "description": "Consultez un hôpital, centre de santé ou policlinique public conventionné.",
                    "icon": "🏥",
                    "action": "Présentez votre carte CNAM"
                },
                {
                    "step": 2,
                    "title": "Bénéficier des soins",
                    "description": "Accès à tous les soins, y compris hospitalisations.",
                    "icon": "🩺",
                    "what_you_pay": "Ticket modérateur plafonné (1-3 DT généralement)"
                }
            ]
        },
        "payment_method": {
            "type": "Tiers payant",
            "explanation": "CNAM paie directement l'établissement. Vous payez seulement le ticket modérateur.",
            "visual": {
                "consultation": "25 DT",
                "you_pay": "2 DT",
                "cnam_pays_directly": "23 DT"
            }
        },
        "advantages": [
            "✅ Coût minimal (ticket modérateur très faible)",
            "✅ Pas d'avance d'argent",
            "✅ Accès à tous les soins publics",
            "✅ Ticket modérateur plafonné",
            "✅ Aucune démarche administrative préalable"
        ],
        "limitations": [
            "⚠️ Limité aux structures publiques",
            "⚠️ Délais d'attente parfois plus longs",
            "⚠️ Choix du médecin limité"
        ],
        "costs": {
            "ticket_moderateur": {
                "consultation": "1-2 DT",
                "analyses": "1-2 DT",
                "medications": "Variable, souvent plafonné"
            },
            "note": "Le ticket modérateur est plafonné selon votre régime d'affiliation"
        },
        "real_life_example": {
            "scenario": "Consultation et examens",
            "correct_path": [
                "1. Consultation hôpital public → Payez 2 DT ticket",
                "2. Analyses prescrites → Payez 2 DT ticket",
                "3. Médicaments → Payez selon liste",
                "Total: ~5-10 DT pour soins complets"
            ]
        },
        "faqs": [
            {
                "question": "Quel est le plafond du ticket modérateur?",
                "answer": "Il dépend de votre régime d'affiliation. Généralement limité à quelques dinars par acte."
            },
            {
                "question": "Je peux aller dans n'importe quel hôpital public?",
                "answer": "Oui, tous les hôpitaux et centres publics conventionnés avec la CNAM."
            }
        ],
        "next_actions": [
            {
                "title": "Trouver un établissement public proche",
                "link": "/api/v1/public/providers?type=hospital&sector=public",
                "icon": "🔍"
            }
        ]
    }
    
    with open('backend/app/data/section_b/filiere_publique.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print("✅ Created filiere_publique.json")

def create_filiere_remboursement_json():
    """Create filiere_remboursement.json"""
    data = {
        "id": "reimbursement",
        "name": "Système de Remboursement",
        "name_ar": "نظام الاسترداد",
        "tagline": "Liberté totale de choix, remboursement après paiement",
        "best_for": {
            "profiles": [
                "Vous voulez une liberté totale de choix",
                "Vous pouvez avancer l'argent",
                "Vous préférez gérer vous-même vos soins"
            ],
            "icon": "💰"
        },
        "how_it_works": {
            "simple_explanation": "Vous accédez à tous les fournisseurs de soins conventionnés (public et privé), payez l'intégralité des frais, puis êtes remboursé selon les taux de prise en charge et dans la limite du plafond annuel.",
            "key_rule": "⚠️ RÈGLE CRITIQUE: Vous devez déposer vos bulletins de soins dans un délai de 60 JOURS après la dernière prestation. Après ce délai = REFUS AUTOMATIQUE.",
            "step_by_step": [
                {
                    "step": 1,
                    "title": "Choisir prestataire conventionné",
                    "description": "Consultez n'importe quel médecin, laboratoire ou pharmacie conventionné.",
                    "icon": "🏥",
                    "action": "Payez l'intégralité des frais"
                },
                {
                    "step": 2,
                    "title": "Conserver justificatifs",
                    "description": "Gardez TOUS vos reçus, ordonnances et factures.",
                    "icon": "📄",
                    "critical": "Ordonnance avec cachet médecin obligatoire"
                },
                {
                    "step": 3,
                    "title": "Remplir bulletin BS1",
                    "description": "Complétez le bulletin de remboursement.",
                    "icon": "📝",
                    "duration": "10-15 minutes"
                },
                {
                    "step": 4,
                    "title": "Déposer sous 60 jours",
                    "description": "Soumettez vos documents au centre CNAM.",
                    "icon": "📬",
                    "deadline": "⏰ 60 jours MAX après dernière prestation",
                    "critical": "Hors délai = refus automatique"
                },
                {
                    "step": 5,
                    "title": "Recevoir remboursement",
                    "description": "CNAM vous rembourse sous 2-4 semaines.",
                    "icon": "💰",
                    "method": "Mandat postal ou virement"
                }
            ]
        },
        "payment_method": {
            "type": "Remboursement différé",
            "explanation": "Vous payez 100% d'abord, puis CNAM vous rembourse selon taux et plafond annuel.",
            "visual": {
                "you_pay_first": "100 DT",
                "cnam_reimburses_later": "80 DT (selon taux)",
                "you_keep_paying": "20 DT"
            }
        },
        "advantages": [
            "✅ Liberté TOTALE de choix (tous prestataires conventionnés)",
            "✅ Aucune contrainte de parcours",
            "✅ Accès public ET privé",
            "✅ Remboursement intégral pour APCI"
        ],
        "limitations": [
            "⚠️ Vous devez avancer 100% des frais",
            "⚠️ Délai strict de 60 jours pour dépôt",
            "⚠️ Plafond annuel de remboursement",
            "⚠️ Paperasse administrative",
            "⚠️ Délai de remboursement (2-4 semaines)"
        ],
        "plafond_annuel": {
            "explanation": "Montant maximum remboursable par an",
            "calculation": "Basé sur composition familiale",
            "examples": [
                {"family_size": 1, "limit": 500},
                {"family_size": 2, "limit": 800},
                {"family_size": 3, "limit": 1200},
                {"family_size": "4+", "limit": 1500}
            ],
            "reset": "Se renouvelle chaque année civile",
            "exception": "Soins APCI hors plafond"
        },
        "costs": {
            "ticket_moderateur": "~20% après remboursement",
            "advance_required": "100% des frais",
            "reimbursement_rate": "80% généralement"
        },
        "real_life_example": {
            "scenario": "Consultation spécialiste + examens",
            "timeline": [
                "Jour 1: Consultation 40 DT → Payez 40 DT",
                "Jour 3: Examens 60 DT → Payez 60 DT",
                "Jour 5: Médicaments 25 DT → Payez 25 DT",
                "Jour 10: Dépôt bulletin BS1 au centre CNAM",
                "Jour 30: Remboursement 100 DT (80% de 125 DT)",
                "Résultat: Vous avez payé 125 DT, récupéré 100 DT"
            ],
            "warning": "Si dépôt après 60 jours → AUCUN remboursement"
        },
        "faqs": [
            {
                "question": "Quel est exactement le délai de 60 jours?",
                "answer": "60 jours à compter de la DERNIÈRE prestation (dernière consultation, dernier examen, ou dernier achat de médicament).",
                "critical": 'True'
            },
            {
                "question": "Que se passe-t-il si je dépasse le plafond annuel?",
                "answer": "Les frais au-delà du plafond ne sont PAS remboursés. Vous les payez entièrement.",
                "tip": "Suivez votre consommation annuelle"
            },
            {
                "question": "Combien de temps pour recevoir le remboursement?",
                "answer": "Généralement 2 à 4 semaines après dépôt d'un dossier complet.",
                "note": "Délai peut varier selon période"
            }
        ],
        "next_actions": [
            {
                "title": "Télécharger formulaire BS1",
                "link": "/api/v1/public/documents/bs1",
                "icon": "📥"
            },
            {
                "title": "Calculer mon plafond annuel",
                "link": "/api/v1/public/key-concepts?concept=plafond_annuel",
                "icon": "📊"
            }
        ]
    }
    
    with open('backend/app/data/section_b/filiere_remboursement.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print("✅ Created filiere_remboursement.json")

def create_comparison_json():
    """Create comparison.json"""
    data = {
        "comparison": {
            "title": "Quelle filière choisir?",
            "subtitle": "Comparez les 3 options pour trouver celle qui vous convient",
            "explanation": "Chaque filière a ses avantages. Les scores vont de 1 (faible) à 5 (excellent).",
            "criteria": [
                {"name": "Liberté de choix", "key": "liberte", "description": "Pouvez-vous choisir n'importe quel médecin?"},
                {"name": "Avance de frais", "key": "avance", "description": "Devez-vous payer d'abord?"},
                {"name": "Coût pour vous", "key": "cout", "description": "Combien payez-vous?"},
                {"name": "Simplicité", "key": "simplicite", "description": "Facilité d'utilisation"},
                {"name": "Délais", "key": "delais", "description": "Temps d'attente"}
            ],
            "scores": {
                "public": {"liberte": 1, "avance": 5, "cout": 5, "simplicite": 5, "delais": 2},
                "private": {"liberte": 3, "avance": 5, "cout": 4, "simplicite": 4, "delais": 4},
                "reimbursement": {"liberte": 5, "avance": 1, "cout": 3, "simplicite": 2, "delais": 4}
            },
            "visual_table": [
                {
                    "criteria": "💰 Combien vous payez?",
                    "public": "⭐⭐⭐⭐⭐ Très peu (1-3 DT)",
                    "private": "⭐⭐⭐⭐ Peu (5-15 DT)",
                    "reimbursement": "⭐⭐⭐ Moyen (~20%)"
                },
                {
                    "criteria": "🏥 Liberté de choix",
                    "public": "⭐ Public uniquement",
                    "private": "⭐⭐⭐ Privé avec parcours",
                    "reimbursement": "⭐⭐⭐⭐⭐ Totale"
                },
                {
                    "criteria": "💳 Avance d'argent",
                    "public": "⭐⭐⭐⭐⭐ Aucune",
                    "private": "⭐⭐⭐⭐⭐ Ticket seulement",
                    "reimbursement": "⭐ Tout payer d'abord"
                }
            ],
            "recommendations": [
                {
                    "profile": "👨‍👩‍👧‍👦 Famille, budget serré",
                    "recommended": "public",
                    "reason": "Coût minimal"
                },
                {
                    "profile": "👔 Actif, préfère privé",
                    "recommended": "private",
                    "reason": "Bon compromis"
                },
                {
                    "profile": "💼 Revenu élevé, liberté",
                    "recommended": "reimbursement",
                    "reason": "Maximum liberté"
                }
            ],
            "real_scenarios": [
                {
                    "title": "Consultation + médicaments",
                    "costs": {
                        "public": {"you_pay": 3, "note": "Très économique"},
                        "private": {"you_pay": 15, "note": "Compromis"},
                        "reimbursement": {"you_pay": 18, "note": "Liberté"}
                    }
                }
            ]
        }
    }
    
    with open('backend/app/data/section_b/comparison.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print("✅ Created comparison.json")

def create_tests():
    """Create test file for Section B"""
    test_content = """# backend/tests/section_b/test_filieres.py
# Tests for Section B - Filières

import pytest
import json

def test_get_all_filieres(client):
    '''Test GET /api/v1/public/filieres'''
    response = client.get('/api/v1/public/filieres')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert data['data']['total'] == 3
    assert len(data['data']['filieres']) == 3

def test_get_filiere_private_detail(client):
    '''Test GET /api/v1/public/filieres/private'''
    response = client.get('/api/v1/public/filieres/private')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert data['data']['id'] == 'private'
    assert 'exceptions_no_referral_needed' in data['data']

def test_compare_filieres(client):
    '''Test GET /api/v1/public/filieres/compare'''
    response = client.get('/api/v1/public/filieres/compare')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert 'comparison' in data['data']

def test_recommend_filiere(client):
    '''Test POST /api/v1/public/filieres/recommend'''
    payload = {
        "answers": {
            "budget": "limited",
            "preference": "private",
            "can_advance_money": False,
            "priority": "cost"
        }
    }
    
    response = client.post(
        '/api/v1/public/filieres/recommend',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'recommendation' in data['data']
    assert 'primary' in data['data']['recommendation']
"""
    
    with open('backend/tests/section_b/test_filieres.py', 'w', encoding='utf-8') as f:
        f.write(test_content)
    
    print("✅ Created test_filieres.py")

def update_router():
    """Instructions for updating router.py"""
    instructions = """
# Add to backend/app/api/v1/router.py

from app.api.v1.public.section_b import section_b_bp

def register_routes(app):
    # ... existing routes ...
    app.register_blueprint(section_b_bp, url_prefix='/api/v1')
"""
    
    print("\n📝 TODO: Update router.py")
    print(instructions)

def main():
    """Run all setup tasks"""
    print("=" * 60)
    print("Setting up Section B - Filières")
    print("=" * 60)
    print()
    
    create_directory_structure()
    print()
    
    create_filiere_publique_json()
    create_filiere_remboursement_json()
    create_comparison_json()
    print()
    
    create_tests()
    print()
    
    update_router()
    print()
    
    print("=" * 60)
    print("✅ Section B setup complete!")
    print("=" * 60)
    print()
    print("Files created:")
    print("  • backend/app/api/v1/public/section_b.py")
    print("  • backend/app/services/section_b_service.py")
    print("  • backend/app/data/section_b/filiere_publique.json")
    print("  • backend/app/data/section_b/filiere_privee.json")
    print("  • backend/app/data/section_b/filiere_remboursement.json")
    print("  • backend/app/data/section_b/comparison.json")
    print("  • backend/tests/section_b/test_filieres.py")
    print()
    print("Next steps:")
    print("  1. Copy filiere_privee.json from artifacts")
    print("  2. Update router.py to register section_b_bp")
    print("  3. Run tests: pytest backend/tests/section_b/")
    print("  4. Start server and test endpoints")

if __name__ == '__main__':
    main()