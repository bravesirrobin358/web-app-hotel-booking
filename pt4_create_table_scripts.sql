progress:
./1. standard insert values
./2. null&unique modifiers
./3. contraints (except employee hotel thing)
./4. look into 'on delete set null/ cascade'
5. Get pgadmin to work

create table ChaineHoteliere(
	nomChaine varchar(255), 
	nombreHotels integer  NOT NULL CHECK(nombreHotels >= 0), 
	addresseBureauxCentraux varchar(255) NOT NULL UNIQUE,
	primary key (nomChaine)
);

create table ChaineHoteliere_Courriel (
	nomChaine varchar(255),
	courriel varchar(255),
	primary key (courriel),
	foreign key (nomChaine) references ChaineHoteliere (nomChaine)
	on delete cascade
);

create table ChaineHoteliere_NumeroTelephone (
	nomChaine varchar(255),
	numeroTelephone varchar(255),
	primary key (numeroTelephone),
	foreign key (nomChaine) references ChaineHoteliere (nomChaine)
	on delete cascade
);

create table Utilisateur (
	nas numeric(9,0),
	adresse varchar(255) NOT NULL UNIQUE,
	prenom varchar(255) NOT NULL,
	nomFamille varchar(255) NOT NULL,
	primary key (nas)
);

create table Client (
	nas numeric(9,0),
	dateEnregistrement Date NOT NULL,
	primary key (nas),
	foreign key (nas) references Utilisateur(nas)
	on delete cascade
);

create table Employe (
	nas numeric(9,0),
	poste varchar(255) NOT NULL,
	primary key (nas),
	foreign key (nas) references Utilisateur(nas)
	on delete cascade
);

create table Hotel (
	nomHotel varchar(255),
	nomChaine varchar(255) NOT NULL UNIQUE, 
	classification integer NOT NULL CHECK(classification >= 0 and classification <= 5), 
	adresse varchar(255) NOT NULL UNIQUE,
	courriel varchar(255) NOT NULL UNIQUE,
	nombreChambres integer NOT NULL CHECK(nombreChambres >= 0),
	nas numeric(9,0),
	primary key (nomHotel),
	foreign key (nomChaine) references ChaineHoteliere (nomChaine)
	on delete cascade,
	foreign key (nas) references Employe (nas)
	on delete set NULL
);

create table Hotel_NumeroTelephone (
	nomHotel varchar(255),
	numeroTelephone varchar(255),
	primary key (numeroTelephone),
	foreign key (nomHotel) references Hotel (nomHotel)
	on delete cascade
);

create table Chambre (
	numero integer CHECK(numero >= 0),
	prix Decimal(11,2) NOT NULL,
	capacite integer NOT NULL CHECK(capacite >= 0),
	peutEtreEntendue Bool NOT NULL,
	vue varchar(255) NOT NULL CHECK(vue in ('MONTAGNE', 'MER', 'AUCUN')),
	nomHotel varchar(255),
	primary key (numero, nomHotel),
	foreign key (nomHotel) references Hotel (nomHotel)
	on delete cascade
);

create table ChambreProbleme (
	numero integer,
	probleme varchar(255),
	nomHotel varchar(255),
	primary key (numero, probleme),
	foreign key (numero, nomHotel) references Chambre (numero, nomHotel)
	on delete cascade
);

create table ChambreCommodite (
	numero integer,
	commodite varchar(255),
	nomHotel varchar(255),
	primary key (numero, commodite),
	foreign key (numero, nomHotel) references Chambre (numero, nomHotel)
	on delete cascade
);

create table Location (
	dateDebut Date,
	dateReserve Date UNIQUE,
	dateFin Date NOT NULL UNIQUE,
	nasClient numeric(9,0) NOT NULL,
	numero integer,
	nomHotel varchar(255),
	nasEmploye numeric(9,0),
	primary key (DateDebut, numero, nomHotel),
	foreign key (numero, nomHotel) references Chambre (numero, nomHotel)
	on delete cascade,
	foreign key (nasClient) references Client (nas)
	on delete cascade,
	foreign key (nasEmploye) references Employe (nas)
	on delete set null
);
