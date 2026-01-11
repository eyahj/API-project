"""
API Endpoints for Section F - Administrative Documents & Procedures
"""
from flask import Blueprint, request
from app.services.section_f_service import section_f_service
from app.utils.responses import success_response, error_response

section_f_bp = Blueprint('section_f', __name__)

@section_f_bp.route('/categories', methods=['GET'])
def get_categories():
    """
    Get all document categories
    ---
    tags:
      - "Section F: Documents & Procedures"
    responses:
      200:
        description: List of categories with icons and descriptions.
    """
    data = section_f_service.get_categories()
    return success_response(data)

@section_f_bp.route('/', methods=['GET'])
def get_documents():
    """
    List all documents or filter by category
    ---
    tags:
      - "Section F: Documents & Procedures"
    parameters:
      - name: category
        in: query
        type: string
        enum: [reimbursement, prior_approval, benefits, care_pathway, apci, atmp, special_care]
        description: Filter by category ID
    responses:
      200:
        description: List of documents with summary information.
    """
    category = request.args.get('category')
    data = section_f_service.get_documents(category)
    return success_response(data)

@section_f_bp.route('/<doc_id>', methods=['GET'])
def get_document_detail(doc_id):
    """
    Get full details for a specific document
    ---
    tags:
      - "Section F: Documents & Procedures"
    parameters:
      - name: doc_id
        in: path
        type: string
        required: true
        description: ID of the document (e.g., bs1)
    responses:
      200:
        description: Full details including requirements, deadlines, and download link.
      404:
        description: Document not found.
    """
    data = section_f_service.get_document_details(doc_id)
    if not data:
        return error_response('Document not found', code=404)
    return success_response(data)

@section_f_bp.route('/search', methods=['GET'])
def search_documents():
    """
    Search documents by name or code
    ---
    tags:
      - "Section F: Documents & Procedures"
    parameters:
      - name: q
        in: query
        type: string
        required: true
        description: Search query
    responses:
      200:
        description: List of matching documents.
    """
    query = request.args.get('q', '').strip()
    if not query:
        return error_response('Query parameter q is required', code=400)
    data = section_f_service.search_documents(query)
    return success_response(data)
