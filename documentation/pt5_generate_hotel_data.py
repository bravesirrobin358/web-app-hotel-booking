import random

chains = []
chainmail = []
chainphone = []
hotels = []
hotelphone = []
rooms = []
roomprob = []
roomcomm = []
users = []
employees = []
works_for = []

postes = ['RH', 'entretien', 'gestion', 'comptabilite']
commodities = ['TV', 'AC', 'refrigerateur']
problems = ['dommages au lit', 'froid', 'dommages au sol']
vowels = ['a', 'e', 'i', 'o', 'u', 'y']
# 100 randomly generated town names, each with 5 characters. 1st is random uppercase letter,
# 2nd and 4th are random vowels, and 3rd & 5th are random lowercase letters.
town_names = ["".join([chr(random.randint(65, 90)),
                                                vowels[random.randint(0, 5)],
                                                chr(random.randint(97, 122)),
                                                vowels[random.randint(0, 5)],
                                                chr(random.randint(97, 122))]) for i in range(100)]
countries = ['Canada', 'USA', 'Mexico']


all_phone_numbers = []
all_adresses = []
all_nas = []

#These functions ensure that each addresse, phone number & nas are unique and not repeated
def make_new_addresse():
    while True:
        adresse = ";".join([str(random.randint(1, 99999)), "Rue de " + "".join([chr(random.randint(65, 90)),
                                                                               vowels[random.randint(0, 5)],
                                                                               chr(random.randint(97, 122)),
                                                                               vowels[random.randint(0, 5)],
                                                                               chr(random.randint(97, 122))]),
                            town_names[random.randint(0, 29)], countries[random.randint(0, 2)]])
        if adresse not in all_adresses:
            all_adresses.append(adresse)
            return adresse


def make_new_phonenumber():
    while True:
        phone_number = random.randint(1000000000, 9999999999)
        if phone_number not in all_phone_numbers:
            all_phone_numbers.append(phone_number)
            return phone_number


def make_new_nas():
    while True:
        nas = random.randint(100000000, 999999999)
        if nas not in all_nas:
            all_nas.append(nas)
            return nas


for i in ['A', 'B', 'C', 'D', 'E']:
    chains.append([i, 8, make_new_addresse()])
    for c in range(3):
        chainphone.append([i, make_new_phonenumber()])
        chainmail.append([i, f"{c}{i}@gmail.com"])

    for h in range(8):
        hotels.append([f'{i}{h}', i, random.randint(0, 5), f"{i}{h}@gmail.com", make_new_addresse(), 5, None])
        if h == 1:
            hotels[-1][4] = ";".join(hotels[-1][4].split(";")[:2]) + ";" + ";".join(hotels[-2][4].split(";")[-2:])
        for hp in range(3):
            hotelphone.append([f'{i}{h}', make_new_phonenumber()])

        for r in range(5):
            rooms.append([r + 1, f'{i}{h}', float(random.randint(75, 250)) - 0.01, r + 1,
                          bool(random.randint(0, 1)), ['MONTAGNE', 'MER', 'AUCUN'][random.randint(0, 2)]])

            random_problem_index_start = random.randint(0,2)
            for rp in range(random.randint(0, 2)):
                roomprob.append([r, f'{i}{h}', problems[(random_problem_index_start + rp) % 3]])

            random_commodity_index_start = random.randint(0, 2)
            for rc in range(random.randint(0, 2)):
                roomcomm.append([r, f'{i}{h}', commodities[(random_problem_index_start + rc) % 3]])

        # First names and last names are randomly generated strings with the same creation guidelines as town names.
        for u in range(random.randint(1, 3)):
            nas = random.randint(100000000, 999999999)
            users.append([nas, make_new_addresse(), "".join([chr(random.randint(65, 90)),
                                                vowels[random.randint(0, 5)],
                                                chr(random.randint(97, 122)),
                                                vowels[random.randint(0, 5)],
                                                chr(random.randint(97, 122))]),
                          "".join([chr(random.randint(65, 90)),
                                   vowels[random.randint(0, 5)],
                                   chr(random.randint(97, 122)),
                                   vowels[random.randint(0, 5)],
                                   chr(random.randint(97, 122))])])

            employees.append([nas, postes[random.randint(0,3)], str(nas)+users[-1][2],
                             "".join([chr(random.randint(65, 90)),
                                   vowels[random.randint(0, 5)],
                                   chr(random.randint(97, 122)),
                                   vowels[random.randint(0, 5)],
                                   chr(random.randint(97, 122))])])
            if u == 0:
                hotels[-1][-1] = nas
            works_for.append([hotels[-1][0], nas])


with open("inserts.sql", "w", encoding="utf-8") as f:
    nl = "\n"
    f.write("delete from ChaineHoteliere;\n \
delete from ChaineHoteliere_Courriel;\n \
delete from ChaineHoteliere_NumeroTelephone;\n \
delete from Utilisateur;\n \
delete from Client;\n \
delete from Employe;\n \
delete from Hotel;\n \
delete from Hotel_NumeroTelephone;\n \
delete from Chambre;\n \
delete from ChambreProbleme;\n \
delete from ChambreCommodite;\n \
delete from Location;\n")
    for c in chains:
        f.write(f"insert into ChaineHoteliere values {tuple(c)};{nl}")
    for c in chainmail:
        f.write(f"insert into ChaineHoteliere_Courriel values {tuple(c)};{nl}")
    for c in chainphone:
        f.write(f"insert into ChaineHoteliere_NumeroTelephone values {tuple(c)};{nl}")
    for c in users:
        f.write(f"insert into Utilisateur values {tuple(c)};{nl}")
    for c in employees:
        f.write(f"insert into Employe values {tuple(c)};{nl}")
    for c in hotels:
        f.write(f"insert into Hotel values {tuple(c)};{nl}")
    for c in hotelphone:
        f.write(f"insert into Hotel_NumeroTelephone values {tuple(c)};{nl}")
    for c in rooms:
        f.write(f"insert into Chambre values {tuple(c)};{nl}")
    for c in works_for:
        f.write(f"insert into Travaille values {tuple(c)};{nl}")
