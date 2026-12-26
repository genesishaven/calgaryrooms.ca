// Rooms from genesishaven.com, copied 25 Dec 2026.
// [type, area, price per week, "Available by" date or '', page on genesishaven.com/space/]
// type: C compact, S smart, G grande, M master with private washroom. Add b = balcony, u = basement.
const ROOMS=[
['C','Beltline',150,'','compact-haven-calgary-9'],['Sb','Beltline',195,'','smart-haven-with-balcony-calgary-7'],['G','Beltline',210,'','grande-haven-calgary-21'],['G','Beltline',215,'','grande-haven-calgary-20'],
['C','Beltline',150,'','compact-haven-calgary-8'],['Sb','Beltline',195,'2027-05-01','smart-haven-with-balcony-calgary-6'],['G','Beltline',210,'','grande-haven-calgary-19'],['G','Beltline',215,'2027-04-01','grande-haven-calgary-18'],
['Sb','Beltline',195,'2027-06-01','smart-haven-calgary-6'],['G','Beltline',215,'2027-06-01','grande-haven-calgary-17'],['G','Beltline',215,'','grande-haven-calgary-16'],['C','Beltline',180,'','compact-haven-calgary-7'],
['Cb','Beltline',180,'2027-06-01','compact-haven-with-balcony-calgary-1'],['S','Beltline',200,'2027-05-01','smart-haven-calgary-5'],['G','Beltline',215,'2027-05-01','grande-haven-calgary-15'],['M','Beltline',245,'','master-bedroom-with-a-private-washroom-calgary-1'],
['C','Beltline',180,'','compact-haven-calgary-6'],['Sb','Beltline',200,'','smart-haven-calgary-4'],['G','Beltline',210,'','grande-haven-calgary-14'],['G','Beltline',210,'2027-05-01','grande-haven-calgary'],
['Sb','Beltline',195,'2027-04-01','smart-haven-with-balcony-calgary-5'],['G','Beltline',210,'2027-02-01','grande-haven-calgary-13'],['C','Beltline',165,'2027-06-01','grande-haven-compact-haven-calgary'],['G','Beltline',210,'2027-03-01','grande-haven-calgary-12'],
['Cb','Beltline',195,'','compact-haven-with-balcony-calgary'],['S','Beltline',195,'','smart-haven-with-balcony-calgary'],['G','Beltline',220,'','grande-haven-calgary-7'],['M','Beltline',245,'','master-bedroom-with-a-private-washroom-calgary'],
['G','Beltline',215,'2027-04-01','grande-haven-calgary-3'],['C','Beltline',175,'','compact-haven-calgary-2'],['Sb','Beltline',195,'','smart-haven-with-balcony-calgary-3'],['S','Beltline',195,'','compact-haven-calgary-3'],
['Sb','Beltline',195,'2027-03-01','smart-haven-with-balcony-calgary-2'],['G','Beltline',215,'','grande-haven-calgary-6'],['G','Beltline',215,'','grande-haven-calgary-5'],['Sb','Beltline',200,'','smart-haven-calgary-1'],
['S','Beltline',190,'2027-02-01','smart-haven-calgary'],['G','Beltline',220,'2027-05-01','grande-haven-1'],['C','Beltline',165,'','compact-haven-calgary-4'],['Sb','Beltline',195,'','smart-haven-with-balcony-calgary-4'],
['G','Beltline',215,'','grande-haven-calgary-9'],['Gb','Beltline',215,'2027-05-01','grande-haven-beltline-calgary'],['C','Beltline',170,'','compact-haven-calgary-5'],['S','Beltline',195,'','smart-haven-calgary-2'],
['M','Beltline',245,'','grande-haven-calgary-10'],['G','Beltline',205,'2027-05-01','grande-haven-calgary-11'],['C','Beltline',175,'2027-05-01','compact-haven-downtown-calgary'],['Sb','Beltline',220,'2027-06-01','smart-haven-with-balcony-downtown-calgary'],
['G','Beltline',210,'','grande-haven-downtown-calgary'],['G','Beltline',210,'2027-05-01','grande-haven-downtown-calgary-1'],
['Su','Haysboro',185,'','b-smart-haven-calgary'],['Su','Haysboro',165,'','smart-loyal-calgary'],['Cu','Haysboro',165,'2027-05-01','smart-haven-calgary-3'],['S','Haysboro',195,'','smart-haven-haysboro'],
['G','Haysboro',220,'','grande-haven-haysboro'],['G','Haysboro',215,'2027-04-01','grand-haven-calgary'],['G','Haysboro',205,'','grand-haven-haysboro']
];
