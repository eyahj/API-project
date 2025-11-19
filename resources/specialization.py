from flask import Flask, request, abort
import uuid
from db import specializations
from flask.views import MethodView
from flask_smorest import Api, Blueprint

blp = Blueprint("specializations",__name__, description="Operations on specializations")

@blp.route("/specialization/<string:specialization_id>")
class Specialization(MethodView):
    def get(self, specialization_id):
        try:
            return specializations[specialization_id]
        except KeyError:
            abort(404, message="Specialization not found")
            
    def delete(self, specialization_id):
        try:
            del specializations[specialization_id]
            return {"message": "Specialization deleted."}
        except KeyError:
            abort(404, message="Specialization not found.")
            
    def put(self, specialization_id):
        try:
            specialization_data = request.get_json()
            if "name" not in specialization_data:
                abort(
                    400,
                    message="Bad request. Ensure 'name' is included in the JSON payload.",
                )
            specialization = specializations[specialization_id]
            specialization |= specialization_data
            return specialization
        except KeyError:
            abort(404, message="Specialization not found.")
            
    
@blp.route("/specialization")
class SpecializationList(MethodView):
    def get(self):
        return {"specializations": list(specializations.values())}

    def post(self):
        specialization_data = request.get_json()
        if "name" not in specialization_data:
            abort(
                400,
                message="Bad request. Ensure 'name' is included in the JSON payload.",
            )
        for specialization in specializations.values():
            if specialization_data["name"] == specialization["name"]:
                abort(400, message="Specialization already exists.")

        specialization_id = uuid.uuid4().hex
        specialization = {**specialization_data, "id": specialization_id}
        specializations[specialization_id] = specialization

        return specialization