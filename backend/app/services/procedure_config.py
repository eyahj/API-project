# Mapping of Part 1 Categories to Specific Procedures

# Mapping of Part 1 & Part 2 Administrative Procedures

RICH_PROCEDURE_CONFIG = {
    # 1. Remboursements (Money back)
    "reimbursement": {
        "consultation_generaliste": {
            "label": "Consultation (Généraliste)",
            "description": "Consultation standard chez un médecin généraliste conventionné.",
            "coverage_rate": 0.80, 
            "max_amount": 45, # Convention rate
            "required_docs": [
                {
                    "code": "BS1", 
                    "name": "Bulletin de soins (BS1)", 
                    "description": "Formulaire jaune à remplir et signer par le médecin.",
                    "source": "CNAM (Guichet ou En ligne)", 
                    "template_url": "/static/forms/bs1.pdf"
                },
                {
                    "code": "HONORAIRES",
                    "name": "Note d'honoraires",
                    "description": "Facture remise par le médecin indiquant le montant payé.",
                    "source": "Médecin",
                    "template_url": None
                },
                {
                    "code": "ORDONNANCE",
                    "name": "Ordonnance médicale",
                    "description": "Liste des médicaments prescrits (si applicable).",
                    "source": "Médecin",
                    "template_url": None
                }
            ]
        },
        "consultation_specialiste": { 
            "label": "Consultation (Spécialiste)",
            "description": "Consultation chez un médecin spécialiste conventionné.",
            "coverage_rate": 0.80,
            "max_amount": 50, 
            "required_docs": [
                {"code": "BS1", "name": "Bulletin de soins (BS1)", "description": "Formulaire jaune médecin.", "source": "CNAM"},
                {"code": "HONORAIRES", "name": "Note d'honoraires", "description": "Facture du spécialiste.", "source": "Médecin"},
                {"code": "ORDONNANCE", "name": "Ordonnance", "description": "Si médicaments prescrits.", "source": "Médecin"}
            ]
        },
        "soins_dentaires": {
            "label": "Soins Dentaires",
            "description": "Soins conservateurs et extractions dentaires.",
            "coverage_rate": 0.50, 
            "max_amount": 45, 
            "required_docs": [
                {"code": "BS1", "name": "Bulletin de soins (BS1)", "description": "Rempli par le dentiste.", "source": "CNAM"},
                {"code": "DEVIS", "name": "Devis descriptif", "description": "Pour les actes prothétiques uniquement.", "source": "Dentiste"},
                {"code": "HONORAIRES", "name": "Facture", "description": "Preuve de paiement.", "source": "Dentiste"}
            ]
        },
        "analyse_medicale": {
            "label": "Analyse Médicale",
            "description": "Examens biologiques en laboratoire.",
            "coverage_rate": 0.70,
            "max_amount": 200, 
            "required_docs": [
                {"code": "BS1", "name": "Bulletin de soins", "description": "Rempli par le laboratoire.", "source": "CNAM"},
                {"code": "RESULTATS", "name": "Copie des résultats", "description": "Compte rendu partiel (sans détails confidentiels).", "source": "Laboratoire"},
                {"code": "ORDONNANCE", "name": "Prescription", "description": "Ordonnance du médecin prescripteur.", "source": "Médecin"}
            ]
        },
        "medicaments": {
            "label": "Médicaments",
            "description": "Achat de médicaments sur ordonnance.",
            "coverage_rate": 0.85,
            "max_amount": 300,
            "required_docs": [
                {"code": "BS1", "name": "Bulletin de soins", "description": "Rempli par le pharmacien.", "source": "CNAM"},
                {"code": "ORDONNANCE", "name": "Ordonnance originale", "description": "Doit porter le cachet de la pharmacie.", "source": "Médecin"},
                {"code": "VIGNETTES", "name": "Vignettes", "description": "À coller sur le bulletin de soins.", "source": "Boîtes de médicaments"}
            ]
        }
    },
    
    # 2. Accords préalables (Permission / Prior Approval)
    "prior_approval": {
        "scanner_irm": {
            "label": "Scanner / IRM",
            "description": "Imagerie médicale avancée nécessitant un accord avant réalisation.",
            "coverage_rate": 0.80, 
            "max_amount": 345, 
            "required_docs": [
                {"code": "AP2", "name": "Demande d'accord préalable (AP2)", "description": "Formulaire spécifique imagerie.", "source": "CNAM"},
                {"code": "LETTRE", "name": "Lettre confidentielle", "description": "Justification médicale du médecin traitant.", "source": "Médecin"}
            ]
        },
        "accouchement_cesarienne": {
             "label": "Accouchement (Césarienne)",
             "description": "Prise en charge d'un accouchement par césarienne en clinique.",
             "coverage_rate": 1.0, 
             "max_amount": 1150, 
             "required_docs": [
                 {"code": "AP1", "name": "Demande d'entente préalable (AP1)", "description": "Formulaire bleu chirurgie.", "source": "CNAM"},
                 {"code": "RAPPORT", "name": "Rapport médical", "description": "Justifiant la nécessité de la césarienne.", "source": "Gynécologue"},
                 {"code": "DEVIS", "name": "Devis estimatif", "description": "Fourni par la clinique.", "source": "Clinique"}
             ]
        },
        "cataracte": {
            "label": "Ophtalmo: Cataracte",
            "description": "Chirurgie de la cataracte (Phaco + Implant).",
            "coverage_rate": 1.0,
            "max_amount": 825,
            "required_docs": [
                {"code": "AP1", "name": "Demande d'entente préalable (AP1)", "description": "Formulaire bleu.", "source": "CNAM"},
                {"code": "BIOMETRIE", "name": "Biométrie", "description": "Mesures pour l'implant.", "source": "Ophtalmologue"},
                {"code": "DEVIS", "name": "Devis", "description": "Coût de l'intervention.", "source": "Clinique"}
            ]
        },
        "hernie_discale": {
            "label": "Neuro: Hernie Discale",
            "description": "Chirurgie du dos (Laminectomie).",
            "coverage_rate": 1.0,
            "max_amount": 1440,
            "required_docs": [
                {"code": "AP1", "name": "Demande AP1", "description": "Formulaire bleu.", "source": "CNAM"},
                {"code": "IMAGERIE", "name": "Scanner ou IRM", "description": "Confirmant le diagnostic.", "source": "Radiologue"},
                {"code": "DEVIS", "name": "Devis", "description": "Détail des frais clinique/chirurgien.", "source": "Clinique"}
            ]
        }
    },
    
    # 3. Indemnités (Salary replacement)
    "benefits": {
        "arret_maladie": {
            "label": "Arrêt Maladie",
            "description": "Indemnité journalière pour incapacité de travail.",
            "coverage_rate": 0.66, 
            "max_amount": 1000,
            "required_docs": [
                {"code": "CERTIFICAT", "name": "Certificat de repos", "description": "Indiquant la durée de l'arrêt.", "source": "Médecin"},
                {"code": "SALAIRE", "name": "Attestation de salaire", "description": "Remplie par l'employeur.", "source": "Employeur"},
                {"code": "DEMANDE", "name": "Imprimé de demande", "description": "Formulaire de demande d'indemnité.", "source": "CNAM"}
            ]
        },
        "conge_maternite": {
            "label": "Congé Maternité",
            "description": "Indemnité pour congé de maternité.",
            "coverage_rate": 1.00,
            "max_amount": 2000,
            "required_docs": [
                {"code": "GROSSESSE", "name": "Certificat de grossesse", "description": "Du 7ème mois.", "source": "Médecin"},
                {"code": "NAISSANCE", "name": "Extrait de naissance", "description": "Après l'accouchement.", "source": "Municipalité"},
                {"code": "SALAIRE", "name": "Attestation de salaire", "description": "Remplie par l'employeur.", "source": "Employeur"}
            ]
        }
    },
    
    # 4. APCI (Long term disease)
    "apci": {
        "demande_apci": {
            "label": "Demande Prise en Charge (APCI)",
            "description": "Demande d'ouverture de droits pour maladie chronique (couverture 100%).",
            "coverage_rate": 1.00, 
            "max_amount": 0, 
            "required_docs": [
                {"code": "APCI_FORM", "name": "Formulaire APCI", "description": "Imprimé spécifique rempli par le médecin traitant.", "source": "CNAM/Médecin"},
                {"code": "RAPPORT", "name": "Rapport médical détaillé", "description": "Historique et justification.", "source": "Médecin"},
                {"code": "BIOLOGIE", "name": "Bilan biologique", "description": "Analyses récentes confirmant le diagnostic.", "source": "Laboratoire"},
                {"code": "IMAGERIE", "name": "Radiologie/Imagerie", "description": "Si nécessaire pour le diagnostic.", "source": "Radiologue"}
            ]
        }
    },
    
    # 5. ATMP (Work accident)
    "atmp": {
        "accident_travail": {
            "label": "Déclaration Accident Travail",
            "description": "Prise en charge suite à un accident sur le lieu de travail.",
            "coverage_rate": 1.00,
            "max_amount": 5000,
            "required_docs": [
                {"code": "POLICE", "name": "Déclaration Police", "description": "PV de l'accident.", "source": "Police/Protection Civile"},
                {"code": "CERTIF_INIT", "name": "Certificat médical initial", "description": "Constat des lésions.", "source": "Urgences/Médecin"},
                {"code": "EMPLOYEUR", "name": "Déclaration employeur", "description": "Formulaire officiel déclaration AT.", "source": "Employeur"}
            ]
        }
    }
}
