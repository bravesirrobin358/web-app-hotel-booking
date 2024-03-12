progress:
./1. standard insert values
./2. null&unique modifiers
./3. contraints (except employee hotel thing)
./4. look into 'on delete set null/ cascade'
5. Get pgadmin to work

create table Chaîne_Hôtelière(
    Nom_Chaîne		varchar(255), 
Nombre_hôtels		integer  NOT NULL CHECK(Nombre_hôtels >= 0), 
Adresse varchar(255) NOT NULL UNIQUE,
	 primary key (Nom_Chaîne),
);

create table Chaîne_Courriels (
    Nom_Chaîne varchar(255),
    Adresse_Électronique varchar(255),
    primary key (Adresse_Électronique),
    foreign key (Nom_Chaîne) references Chaîne_Hôtelière (Nom_Chaîne)
    on delete cascade
);

create table Chaîne_Téléphones (
    Nom_Chaîne varchar(255),
    Numéro_Téléphone varchar(255),
    primary key (Numéro_Téléphone),
    foreign key (Nom_Chaîne) references Chaîne_Hôtelière (Nom_Chaîne)
    on delete cascade
);

create table Utilisateur (
    NAS numeric(9,0),
Adresse varchar(255) NOT NULL UNIQUE,
Prénom varchar(255) NOT NULL,
Nom_Milieu varchar(255),
Nom_Famille varchar(255) NOT NULL,
primary key (NAS),
CONSTRAINT Adresse UNIQUE (Numéro_de_rue, Nom_de_rue, Numéro_dappartement, Ville, Région, Pays, Code_postal)
);

create table Client (
    NAS numeric(9,0),
    Date_Enregistrement Date NOT NULL,
    primary key (NAS),
    foreign key (NAS) references Utilisateur(NAS)
    on delete cascade
);

create table Employé (
    NAS numeric(9,0),
    Poste varchar(255) NOT NULL,
    primary key (NAS),
    foreign key (NAS) references Utilisateur(NAS)
    on delete cascade
);

create table Hôtel (
    Nom_Hôtel varchar(255),
    Nom_Chaîne		varchar(255) NOT NULL UNIQUE, 
Classification integer NOT NULL CHECK(Classification >= 0 and Classification <= 5), 
Adresse varchar(255) NOT NULL UNIQUE,
Adresse_Électronique varchar(255) NOT NULL,
Numéro_de_Chambres integer NOT NULL CHECK(Numéro_de_Chambres >= 0),
NAS numeric(9,0),
primary key (Nom_Hôtel),
foreign key (Nom_Chaîne) references Chaîne_Hôtelière (Nom_Chaîne)
on delete cascade,
foreign key (NAS) references Employé (NAS)
on delete set null,
CONSTRAINT Adresse UNIQUE (Numéro_de_rue, Nom_de_rue, Numéro_dappartement, Ville, Région, Pays, Code_postal)
);

create table Hôtel_Téléphones (
    Nom_Hôtel varchar(255),
    Numéro_Téléphone varchar(255),
    primary key (Numéro_Téléphone),
    foreign key (Nom_Hôtel) references Hôtel (Nom_Hôtel)
    on delete cascade
);

create table Chambre (
    Numéro integer CHECK(Numéro >= 0),
    Prix Float(2) NOT NULL,
    Capacité integer NOT NULL CHECK(Capacité >= 0),
    Peut_être_étendue Bool NOT NULL,
    Vue varchar(255) NOT NULL,
    Nom_Hôtel varchar(255),
    primary key (Numéro, Nom_Hôtel),
    foreign key (Nom_Hôtel) references Hôtel (Nom_Hôtel)
on delete cascade
);

create table Chambre_Problème (
Numéro integer,
Problème varchar(255),
primary key (Numéro, Problème),
foreign key (Numéro) references Chambre (Numéro)
on delete cascade
);

create table Chambre_Commodité (
Numéro integer,
Commodité varchar(255),
primary key (Numéro, Commodité),
foreign key (Numéro) references Chambre (Numéro)
on delete cascade
);

create table Location (
    Date_Début Date,
    Date_Réservé Date UNIQUE,
    Date_Fin Date NOT NULL UNIQUE,
    NAS_Client numeric(9,0) NOT NULL,
    Numéro integer,
    Nom_Hôtel varchar(255),
    NAS_Employé numeric(9,0),
    primary key (Date_Début, Numéro, Nom_Hôtel),
    foreign key (Numéro, Nom_Hôtel) references Chambre (Numéro, Nom_Hôtel)
    on delete cascade,
    foreign key (NAS_Client) references Client (NAS)
    on delete cascade,
    foreign key (NAS_Employé) references Employé (NAS)
    on delete set null
);

