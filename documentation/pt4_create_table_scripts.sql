create table ChaineHoteliere(
	nomChaine varchar(255) NOT NULL UNIQUE, 
	nombreHotels integer NOT NULL CHECK(nombreHotels >= 0), 
	addresseBureauxCentraux varchar(255) NOT NULL UNIQUE,
	primary key (nomChaine)
);

create table ChaineHoteliere_Courriel (
	nomChaine varchar(255) NOT NULL,
	courriel varchar(255) NOT NULL,
	primary key (courriel),
	foreign key (nomChaine) references ChaineHoteliere (nomChaine)
	on delete cascade
);

create table ChaineHoteliere_NumeroTelephone (
	nomChaine varchar(255) NOT NULL,
	numeroTelephone bigint NOT NULL,
	primary key (numeroTelephone),
	foreign key (nomChaine) references ChaineHoteliere (nomChaine)
	on delete cascade
);

create table Utilisateur (
	nas numeric(9,0) NOT NULL UNIQUE,
	adresse varchar(255) NOT NULL,
	prenom varchar(255) NOT NULL,
	nomFamille varchar(255) NOT NULL,
	primary key (nas)
);

create table Client (
	nas numeric(9,0) NOT NULL UNIQUE,
	dateEnregistrement Date NOT NULL,
	primary key (nas),
	foreign key (nas) references Utilisateur(nas)
	on delete cascade
);

create table Employe (
	nas numeric(9,0) NOT NULL UNIQUE,
	poste varchar(255) NOT NULL,
	nomUtilisateur varchar(255) NOT NULL UNIQUE,
	motDePasse varchar(255) NOT NULL UNIQUE,
	primary key (nas),
	foreign key (nas) references Utilisateur(nas)
	on delete cascade
);

create table Hotel (
	nomHotel varchar(255) NOT NULL UNIQUE,
	nomChaine varchar(255) NOT NULL, 
	classification integer NOT NULL CHECK(classification >= 0 and classification <= 5), 
	adresse varchar(255) NOT NULL UNIQUE,
	courriel varchar(255) NOT NULL UNIQUE,
	nombreChambres integer NOT NULL CHECK(nombreChambres >= 0),
	nasGestionnaire numeric(9,0),
	primary key (nomHotel),
	foreign key (nomChaine) references ChaineHoteliere (nomChaine)
	on delete cascade,
	foreign key (nasGestionnaire) references Employe (nas)
	on delete set NULL
);

create table Travaille (
	nomHotel varchar(255),
	nas numeric(9,0),
	primary key (nas),
	foreign key (nomHotel) references Hotel(nomHotel)
	on delete cascade,
	foreign key (nas) references Employe(nas)
	on delete cascade
);

create table Hotel_NumeroTelephone (
	nomHotel varchar(255) NOT NULL,
	numeroTelephone bigint NOT NULL,
	primary key (numeroTelephone),
	foreign key (nomHotel) references Hotel (nomHotel)
	on delete cascade
);

create table Chambre (
	numero integer CHECK(numero >= 0),
	nomHotel varchar(255) NOT NULL,
	prix decimal(11,2) NOT NULL,
	capacite integer NOT NULL CHECK(capacite >= 0),
	peutEtreEntendue Bool NOT NULL,
	vue varchar(255) NOT NULL CHECK(vue in ('MONTAGNE', 'MER', 'AUCUN')),
	primary key (numero, nomHotel),
	foreign key (nomHotel) references Hotel (nomHotel)
	on delete cascade
);

create table ChambreProbleme (
	numero integer NOT NULL,
	nomHotel varchar(255) NOT NULL,
	probleme varchar(255) NOT NULL,
	primary key (numero, nomHotel, probleme),
	foreign key (numero, nomHotel) references Chambre (numero, nomHotel)
	on delete cascade
);

create table ChambreCommodite (
	numero integer NOT NULL,
	nomHotel varchar(255) NOT NULL,
	commodite varchar(255) NOT NULL,
	primary key (numero, nomHotel, commodite),
	foreign key (numero, nomHotel) references Chambre (numero, nomHotel)
	on delete cascade
);

create table Location (
	dateDebut Date NOT NULL,
	dateReserve Date,
	dateFin Date NOT NULL,
	nasClient numeric(9,0) NOT NULL,
	numero integer NOT NULL,
	nomHotel varchar(255) NOT NULL,
	nasEmploye numeric(9,0) NOT NULL,
	primary key (dateDebut, numero, nomHotel),
	foreign key (numero, nomHotel) references Chambre (numero, nomHotel)
	on delete cascade,
	foreign key (nasClient) references Client (nas)
	on delete cascade,
	foreign key (nasEmploye) references Employe (nas)
	on delete set null
);
