from app.main import create_app
from app.extensions import db
from app.models.db_models import Document, ContentBlock
import os

app = create_app(os.getenv('FLASK_CONFIG') or 'default')

with app.app_context():
    doc_count = Document.query.count()
    block_count = ContentBlock.query.filter_by(section='F').count()
    
    print(f"Total Documents in DB: {doc_count}")
    print(f"Total Section F Blocks in DB: {block_count}")
    
    if doc_count > 0:
        first_doc = Document.query.first()
        print(f"Sample Document: {first_doc.name} (Code: {first_doc.code})")

    if block_count > 0:
        block = ContentBlock.query.filter_by(section='F').first()
        print(f"Sample Block Key: {block.key}")
        print(f"Block Content keys: {list(block.content if block.content else [])}")
