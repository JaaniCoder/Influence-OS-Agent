from flask import Flask, send_from_directory
from routes.generate import generate_bp
from routes.linkedin_routes import linkedin_bp
from flask_cors import CORS
import os

app = Flask(__name__)
app.secret_key = "hbasdhfkinweejjijlsiofdfvihuwheilbyefabsjhbfkyuWGYUFBAHBKHFBHSBKDKJFBAKHB"
CORS(app, supports_credentials=True)

app.register_blueprint(generate_bp)
app.register_blueprint(linkedin_bp)

@app.route("/favicon.ico")
def favicon():
    return send_from_directory(
        os.path.join(app.root_path, 'static'),
        'favicon.ico', mimetype='image/vnd.microsoft.icon'
    )
if __name__ == '__main__':
    app.run(debug=True)
