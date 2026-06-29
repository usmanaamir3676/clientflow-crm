from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, SessionLocal
from models import Client

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def home():
    return {"message": "ClientFlow CRM API Running"}

@app.post("/clients")
def create_client(
    name: str,
    email: str,
    company: str,
    status: str,
    notes: str = "",
    db: Session = Depends(get_db)
):
    client = Client(
        name=name,
        email=email,
        company=company,
        status=status,
        notes=notes
    )

    db.add(client)
    db.commit()
    db.refresh(client)

    return client

@app.get("/clients")
def get_clients(db: Session = Depends(get_db)):
    return db.query(Client).all()

@app.delete("/clients/{client_id}")
def delete_client(
    client_id: int,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(Client.id == client_id).first()

    if not client:
        return {"message": "Client not found"}

    db.delete(client)
    db.commit()

    return {"message": "Client deleted"}

@app.put("/clients/{client_id}")
def update_client(
    client_id: int,
    name: str,
    email: str,
    company: str,
    status: str,
    notes: str = "",
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(Client.id == client_id).first()

    if not client:
        return {"message": "Client not found"}

    client.name = name
    client.email = email
    client.company = company
    client.status = status
    client.notes = notes

    db.commit()
    db.refresh(client)

    return client