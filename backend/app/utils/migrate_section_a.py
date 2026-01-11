"""
Simple utility script to create Section A tables and populate data.
Run this from within Flask shell or as module: python -m app.utils.migrate_section_a
"""

import json
from datetime import datetime
from pathlib import Path

def load_json_data():
    """Load the overview.json file"""
    from app.main import create_app
    app = create_app()
    base_path = Path(app.root_path) / 'data' / 'section_a'
    json_path = base_path / 'overview.json'
    
    with open(json_path, 'r', encoding='utf-8') as f:
        return json.load(f)


def run_migration():
    """Run the complete migration"""
    from app.main import create_app
    from app.extensions import db
    from app.models.section_a import (
        OverviewSection, OverviewBlock, OverviewList,
        OverviewCategory, OverviewKeyConcept
    )
    
    app = create_app()
    
    with app.app_context():
        print("="*60)
        print("Section A Migration: JSON → SQL")
        print("="*60)
        
        # Create tables
        print("\n1. Creating database tables...")
        db.create_all()
        print("✓ Tables created")
        
        # Load JSON data
        print("\n2. Loading JSON data...")
        data = load_json_data()
        print("✓ JSON loaded")
        
        # Clear existing data
        print("\n3. Clearing existing Section A data...")
        OverviewSection.query.delete()
        db.session.commit()
        print("✓ Cleared")
        
        # Migrate section metadata
        print("\n4. Migrating section metadata...")
        section = OverviewSection(
            id=data.get('id', 'overview'),
            title=data.get('title', ''),
            subtitle=data.get('subtitle', ''),
            language=data.get('language', 'fr'),
            version=data.get('version', '1.0'),
            last_updated=datetime.strptime(data.get('last_updated', '2026-01-05'), '%Y-%m-%d').date()
        )
        db.session.add(section)
        db.session.commit()
        print(f"✓ Section: {section.title}")
        
        # Migrate introduction
        print("\n5. Migrating introduction...")
        intro_data = data.get('introduction', {})
        block = OverviewBlock(
            section_id=section.id,
            block_key='introduction',
            question=intro_data.get('question', ''),
            content=intro_data.get('content', '')
        )
        db.session.add(block)
        db.session.commit()
        print("✓ Introduction")
        
        # Migrate who_is_covered
        print("\n6. Migrating who_is_covered...")
        who_data = data.get('who_is_covered', {})
        block = OverviewBlock(
            section_id=section.id,
            block_key='who_is_covered',
            question=who_data.get('question', ''),
            content=who_data.get('content', ''),
            note=who_data.get('note', '')
        )
        db.session.add(block)
        db.session.flush()
        
        for idx, beneficiary in enumerate(who_data.get('beneficiaries', [])):
            list_item = OverviewList(
                block_id=block.id,
                item_order=idx,
                label=beneficiary
            )
            db.session.add(list_item)
        db.session.commit()
        print(f"✓ Who is covered ({len(who_data.get('beneficiaries', []))} items)")
        
        # Migrate what_is_covered
        print("\n7. Migrating what_is_covered...")
        what_data = data.get('what_is_covered', {})
        block = OverviewBlock(
            section_id=section.id,
            block_key='what_is_covered',
            question=what_data.get('question', ''),
            intro=what_data.get('intro', '')
        )
        db.session.add(block)
        db.session.commit()
        print("✓ What is covered block")
        
        # Migrate categories
        print("\n8. Migrating categories...")
        for idx, cat in enumerate(what_data.get('categories', [])):
            category = OverviewCategory(
                id=cat.get('id', ''),
                section_id=section.id,
                name=cat.get('name', ''),
                description=cat.get('description', ''),
                link=cat.get('link', ''),
                category_order=idx
            )
            db.session.add(category)
        db.session.commit()
        print(f"✓ Categories ({len(what_data.get('categories', []))} items)")
        
        # Migrate what_is_not_covered
        print("\n9. Migrating what_is_not_covered...")
        not_covered_data = data.get('what_is_not_covered', {})
        block = OverviewBlock(
            section_id=section.id,
            block_key='what_is_not_covered',
            question=not_covered_data.get('question', ''),
            intro=not_covered_data.get('intro', '')
        )
        db.session.add(block)
        db.session.flush()
        
        for idx, exclusion in enumerate(not_covered_data.get('exclusions', [])):
            list_item = OverviewList(
                block_id=block.id,
                item_order=idx,
                item_id=exclusion.get('id', ''),
                label=exclusion.get('label', ''),
                explanation=exclusion.get('explanation', '')
            )
            db.session.add(list_item)
        db.session.commit()
        print(f"✓ Exclusions ({len(not_covered_data.get('exclusions', []))} items)")
        
        # Migrate how_it_works
        print("\n10. Migrating how_it_works...")
        how_data = data.get('how_it_works', {})
        block = OverviewBlock(
            section_id=section.id,
            block_key='how_it_works',
            question=how_data.get('question', ''),
            note=how_data.get('note', '')
        )
        db.session.add(block)
        db.session.flush()
        
        for idx, step in enumerate(how_data.get('steps', [])):
            list_item = OverviewList(
                block_id=block.id,
                item_order=idx,
                description=step
            )
            db.session.add(list_item)
        db.session.commit()
        print(f"✓ How it works ({len(how_data.get('steps', []))} steps)")
        
        # Migrate key_concepts
        print("\n11. Migrating key_concepts...")
        for idx, concept in enumerate(data.get('key_concepts', [])):
            key_concept = OverviewKeyConcept(
                id=concept.get('id', ''),
                section_id=section.id,
                term=concept.get('term', ''),
                definition=concept.get('definition', ''),
                link=concept.get('link', ''),
                concept_order=idx
            )
            db.session.add(key_concept)
        db.session.commit()
        print(f"✓ Key concepts ({len(data.get('key_concepts', []))} items)")
        
        # Verify
        print("\n" + "="*60)
        print("VERIFICATION")
        print("="*60)
        print(f"Sections: {OverviewSection.query.count()}")
        print(f"Blocks: {OverviewBlock.query.count()}")
        print(f"Lists: {OverviewList.query.count()}")
        print(f"Categories: {OverviewCategory.query.count()}")
        print(f"Concepts: {OverviewKeyConcept.query.count()}")
        print("\n✅ Migration completed successfully!")


if __name__ == '__main__':
    run_migration()
