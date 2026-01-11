"""
Data migration script to populate Section A SQL tables from JSON file.
Run this script to migrate data from overview.json to the database.
"""

import sys
import os
import json
from datetime import datetime
from pathlib import Path

# Add backend directory to Python path
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

from app.main import create_app
from app.extensions import db
from app.models.section_a import (
    OverviewSection,
    OverviewBlock,
    OverviewList,
    OverviewCategory,
    OverviewKeyConcept,
    OverviewNextStep
)


def load_json_data():
    """Load the existing overview.json file"""
    json_path = backend_dir / 'app' / 'data' / 'section_a' / 'overview.json'
    with open(json_path, 'r', encoding='utf-8') as f:
        return json.load(f)


def clear_existing_data():
    """Clear existing Section A data (for idempotent migration)"""
    print("Clearing existing Section A data...")
    OverviewSection.query.delete()
    db.session.commit()
    print("✓ Existing data cleared")


def migrate_section_metadata(data):
    """Migrate main section metadata"""
    print("\nMigrating section metadata...")
    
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
    print(f"✓ Section metadata created: {section.title}")
    return section


def migrate_introduction(data, section):
    """Migrate introduction block"""
    print("\nMigrating introduction block...")
    
    intro_data = data.get('introduction', {})
    block = OverviewBlock(
        section_id=section.id,
        block_key='introduction',
        question=intro_data.get('question', ''),
        content=intro_data.get('content', '')
    )
    
    db.session.add(block)
    db.session.commit()
    print(f"✓ Introduction block created")
    return block


def migrate_who_is_covered(data, section):
    """Migrate who_is_covered block with beneficiaries list"""
    print("\nMigrating who_is_covered block...")
    
    who_data = data.get('who_is_covered', {})
    block = OverviewBlock(
        section_id=section.id,
        block_key='who_is_covered',
        question=who_data.get('question', ''),
        content=who_data.get('content', ''),
        note=who_data.get('note', '')
    )
    
    db.session.add(block)
    db.session.flush()  # Get block ID without committing
    
    # Add beneficiaries list
    beneficiaries = who_data.get('beneficiaries', [])
    for idx, beneficiary in enumerate(beneficiaries):
        list_item = OverviewList(
            block_id=block.id,
            item_order=idx,
            label=beneficiary
        )
        db.session.add(list_item)
    
    db.session.commit()
    print(f"✓ Who is covered block created with {len(beneficiaries)} beneficiaries")
    return block


def migrate_what_is_covered(data, section):
    """Migrate what_is_covered block"""
    print("\nMigrating what_is_covered block...")
    
    what_data = data.get('what_is_covered', {})
    block = OverviewBlock(
        section_id=section.id,
        block_key='what_is_covered',
        question=what_data.get('question', ''),
        intro=what_data.get('intro', '')
    )
    
    db.session.add(block)
    db.session.commit()
    print(f"✓ What is covered block created")
    return block


def migrate_categories(data, section):
    """Migrate covered service categories"""
    print("\nMigrating service categories...")
    
    categories_data = data.get('what_is_covered', {}).get('categories', [])
    count = 0
    
    for idx, cat in enumerate(categories_data):
        category = OverviewCategory(
            id=cat.get('id', ''),
            section_id=section.id,
            name=cat.get('name', ''),
            description=cat.get('description', ''),
            link=cat.get('link', ''),
            category_order=idx
        )
        db.session.add(category)
        count += 1
    
    db.session.commit()
    print(f"✓ Created {count} service categories")


def migrate_what_is_not_covered(data, section):
    """Migrate what_is_not_covered block with exclusions"""
    print("\nMigrating what_is_not_covered block...")
    
    not_covered_data = data.get('what_is_not_covered', {})
    block = OverviewBlock(
        section_id=section.id,
        block_key='what_is_not_covered',
        question=not_covered_data.get('question', ''),
        intro=not_covered_data.get('intro', '')
    )
    
    db.session.add(block)
    db.session.flush()
    
    # Add exclusions list
    exclusions = not_covered_data.get('exclusions', [])
    for idx, exclusion in enumerate(exclusions):
        list_item = OverviewList(
            block_id=block.id,
            item_order=idx,
            item_id=exclusion.get('id', ''),
            label=exclusion.get('label', ''),
            explanation=exclusion.get('explanation', '')
        )
        db.session.add(list_item)
    
    db.session.commit()
    print(f"✓ What is not covered block created with {len(exclusions)} exclusions")
    return block


def migrate_how_it_works(data, section):
    """Migrate how_it_works block with steps"""
    print("\nMigrating how_it_works block...")
    
    how_data = data.get('how_it_works', {})
    block = OverviewBlock(
        section_id=section.id,
        block_key='how_it_works',
        question=how_data.get('question', ''),
        note=how_data.get('note', '')
    )
    
    db.session.add(block)
    db.session.flush()
    
    # Add steps list
    steps = how_data.get('steps', [])
    for idx, step in enumerate(steps):
        list_item = OverviewList(
            block_id=block.id,
            item_order=idx,
            description=step
        )
        db.session.add(list_item)
    
    db.session.commit()
    print(f"✓ How it works block created with {len(steps)} steps")
    return block


def migrate_key_concepts(data, section):
    """Migrate key concepts"""
    print("\nMigrating key concepts...")
    
    concepts_data = data.get('key_concepts', [])
    count = 0
    
    for idx, concept in enumerate(concepts_data):
        key_concept = OverviewKeyConcept(
            id=concept.get('id', ''),
            section_id=section.id,
            term=concept.get('term', ''),
            definition=concept.get('definition', ''),
            link=concept.get('link', ''),
            concept_order=idx
        )
        db.session.add(key_concept)
        count += 1
    
    db.session.commit()
    print(f"✓ Created {count} key concepts")


def verify_migration():
    """Verify that data was migrated correctly"""
    print("\n" + "="*60)
    print("VERIFICATION")
    print("="*60)
    
    section_count = OverviewSection.query.count()
    block_count = OverviewBlock.query.count()
    list_count = OverviewList.query.count()
    category_count = OverviewCategory.query.count()
    concept_count = OverviewKeyConcept.query.count()
    
    print(f"\n✓ Overview Sections: {section_count}")
    print(f"✓ Content Blocks: {block_count}")
    print(f"✓ List Items: {list_count}")
    print(f"✓ Service Categories: {category_count}")
    print(f"✓ Key Concepts: {concept_count}")
    
    if section_count == 1 and block_count >= 5 and category_count >= 5 and concept_count >= 3:
        print("\n✅ Migration completed successfully!")
        return True
    else:
        print("\n⚠️ Migration may be incomplete. Please review the data.")
        return False


def main():
    """Main migration function"""
    print("="*60)
    print("Section A Data Migration: JSON → SQL")
    print("="*60)
    
    # Create Flask app context
    app = create_app()
    
    with app.app_context():
        try:
            # Load JSON data
            print("\nLoading JSON data...")
            data = load_json_data()
            print(f"✓ Loaded overview.json")
            
            # Clear existing data
            clear_existing_data()
            
            # Migrate data
            section = migrate_section_metadata(data)
            migrate_introduction(data, section)
            migrate_who_is_covered(data, section)
            migrate_what_is_covered(data, section)
            migrate_categories(data, section)
            migrate_what_is_not_covered(data, section)
            migrate_how_it_works(data, section)
            migrate_key_concepts(data, section)
            
            # Verify migration
            success = verify_migration()
            
            if success:
                print("\n🎉 All data successfully migrated to SQL database!")
            else:
                print("\n⚠️ Please check the database for any issues.")
                
        except Exception as e:
            print(f"\n❌ Error during migration: {e}")
            db.session.rollback()
            raise


if __name__ == '__main__':
    main()
