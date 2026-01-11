from app.models.section_a import (
    OverviewSection,
    OverviewBlock,
    OverviewList,
    OverviewCategory,
    OverviewKeyConcept
)


class SectionAService:
    """Business logic for Section A using SQL database"""
    
    def get_overview(self):
        """
        Build overview response from database tables.
        Returns the same JSON structure as the previous JSON file for API compatibility.
        """
        try:
            # Fetch the main section
            section = OverviewSection.query.filter_by(id='overview').first()
            if not section:
                return {}
            
            # Build response structure
            response = {
                'id': section.id,
                'section': 'A',
                'title': section.title,
                'subtitle': section.subtitle,
                'language': section.language,
                'version': section.version,
                'last_updated': section.last_updated.isoformat() if section.last_updated else None
            }
            
            # Add introduction
            intro_block = OverviewBlock.query.filter_by(
                section_id=section.id,
                block_key='introduction'
            ).first()
            
            if intro_block:
                response['introduction'] = {
                    'question': intro_block.question,
                    'content': intro_block.content
                }
            
            # Add who_is_covered
            who_block = OverviewBlock.query.filter_by(
                section_id=section.id,
                block_key='who_is_covered'
            ).first()
            
            if who_block:
                beneficiaries = OverviewList.query.filter_by(
                    block_id=who_block.id
                ).order_by(OverviewList.item_order).all()
                
                response['who_is_covered'] = {
                    'question': who_block.question,
                    'content': who_block.content,
                    'beneficiaries': [b.label for b in beneficiaries],
                    'note': who_block.note
                }
            
            # Add what_is_covered
            what_block = OverviewBlock.query.filter_by(
                section_id=section.id,
                block_key='what_is_covered'
            ).first()
            
            categories = OverviewCategory.query.filter_by(
                section_id=section.id
            ).order_by(OverviewCategory.category_order).all()
            
            if what_block:
                response['what_is_covered'] = {
                    'question': what_block.question,
                    'intro': what_block.intro,
                    'categories': [
                        {
                            'id': cat.id,
                            'name': cat.name,
                            'description': cat.description,
                            'link': cat.link
                        }
                        for cat in categories
                    ]
                }
            
            # Add what_is_not_covered
            not_covered_block = OverviewBlock.query.filter_by(
                section_id=section.id,
                block_key='what_is_not_covered'
            ).first()
            
            if not_covered_block:
                exclusions = OverviewList.query.filter_by(
                    block_id=not_covered_block.id
                ).order_by(OverviewList.item_order).all()
                
                response['what_is_not_covered'] = {
                    'question': not_covered_block.question,
                    'intro': not_covered_block.intro,
                    'exclusions': [
                        {
                            'id': exc.item_id,
                            'label': exc.label,
                            'explanation': exc.explanation
                        }
                        for exc in exclusions
                    ]
                }
            
            # Add how_it_works
            how_block = OverviewBlock.query.filter_by(
                section_id=section.id,
                block_key='how_it_works'
            ).first()
            
            if how_block:
                steps = OverviewList.query.filter_by(
                    block_id=how_block.id
                ).order_by(OverviewList.item_order).all()
                
                response['how_it_works'] = {
                    'question': how_block.question,
                    'steps': [s.description for s in steps],
                    'note': how_block.note
                }
            
            # Add key_concepts
            concepts = OverviewKeyConcept.query.filter_by(
                section_id=section.id
            ).order_by(OverviewKeyConcept.concept_order).all()
            
            response['key_concepts'] = [
                {
                    'id': concept.id,
                    'term': concept.term,
                    'definition': concept.definition,
                    **({'link': concept.link} if concept.link else {})
                }
                for concept in concepts
            ]
            
            return response
            
        except Exception as e:
            print(f"Error loading overview from database: {e}")
            return {}
    
    def get_coverage_scope(self, category=None):
        """Extract coverage scope from database"""
        overview = self.get_overview()
        data = overview.get('what_is_covered', {})
        
        if category:
            filtered = next(
                (c for c in data.get('categories', []) if c.get('id') == category),
                None
            )
            return filtered
        
        return data
    
    def get_coverage_exclusions(self):
        """Extract coverage exclusions from database"""
        overview = self.get_overview()
        return overview.get('what_is_not_covered', {})
    
    def get_key_concepts(self, concept=None):
        """Extract key concepts from database"""
        overview = self.get_overview()
        concepts = overview.get('key_concepts', [])
        
        if concept:
            filtered = next(
                (c for c in concepts if c.get('id') == concept),
                None
            )
            return filtered
        
        return {"concepts": concepts}


# Singleton instance
section_a_service = SectionAService()
