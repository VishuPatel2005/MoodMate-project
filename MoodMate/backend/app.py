import sqlite3
from flask import Flask, render_template, request, redirect, url_for, session, g

# --- App Setup ---
app = Flask(__name__, static_folder='../static', template_folder='templates')
app.secret_key = 'your_super_secret_key'  # Change this in a real application
DATABASE = 'database.db'

# --- Database Functions ---

def get_db():
    """Opens a new database connection if there is none yet for the current application context."""
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row  # This allows accessing columns by name
    return db

@app.teardown_appcontext
def close_connection(exception):
    """Closes the database again at the end of the request."""
    db = getattr(g, '_database', None)
    # This line has been corrected from 'is not in None' to 'is not None'
    if db is not None:
        db.close()

def init_db():
    """Initializes the database and creates the users table if it doesn't exist."""
    with app.app_context():
        db = get_db()
        with app.open_resource('schema.sql', mode='r') as f:
            db.cursor().executescript(f.read())
        db.commit()

# --- Main Application Routes ---

@app.route('/')
def home():
    return redirect(url_for('login'))

@app.route('/dashboard')
def index():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    return render_template('index.html')

# --- Authentication Routes ---

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form['email']
        password = request.form['password']
        db = get_db()
        user = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()

        if user and user['password'] == password:
            session.clear()
            session['user_id'] = user['id']
            return redirect(url_for('index'))
        else:
            return "Invalid credentials. Please try again."
            
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        
        db = get_db()
        try:
            db.execute(
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                (name, email, password)
            )
            db.commit()
        except sqlite3.IntegrityError:
            return "An account with this email already exists."
        
        return redirect(url_for('login'))
    
    return render_template('register.html')

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

# --- User Profile Route ---

@app.route('/profile')
def profile():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    db = get_db()
    user_data = db.execute(
        'SELECT * FROM users WHERE id = ?', (session['user_id'],)
    ).fetchone()
    
    if not user_data:
        return redirect(url_for('login'))

    return render_template('profile.html', user=user_data)


# --- Initialize and Run ---
# We need a schema.sql file for this to work
# For now, let's create the table manually if the DB doesn't exist
def init_db_first_time():
    conn = sqlite3.connect(DATABASE)
    conn.execute('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL)')
    conn.close()

if __name__ == '__main__':
    init_db_first_time() # Create the database and table
    app.run(debug=True)

