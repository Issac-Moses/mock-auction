export const IPL_TEAMS = [
  {
    name: 'Mumbai Indians',
    shortName: 'MI',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/MI.png',
    primaryColor: '#004BA0',
    secondaryColor: '#FFFFFF',
  },
  {
    name: 'Chennai Super Kings',
    shortName: 'CSK',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/CSK.png',
    primaryColor: '#FFFF00',
    secondaryColor: '#0081E4',
  },
  {
    name: 'Royal Challengers Bangalore',
    shortName: 'RCB',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/RCB.png',
    primaryColor: '#EC1C24',
    secondaryColor: '#2B2A29',
  },
  {
    name: 'Kolkata Knight Riders',
    shortName: 'KKR',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/KKR.png',
    primaryColor: '#3A225D',
    secondaryColor: '#B3995D',
  },
  {
    name: 'Rajasthan Royals',
    shortName: 'RR',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/RR.png',
    primaryColor: '#EA1A85',
    secondaryColor: '#004BA0',
  },
  {
    name: 'Sunrisers Hyderabad',
    shortName: 'SRH',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/SRH.png',
    primaryColor: '#FF822A',
    secondaryColor: '#000000',
  },
  {
    name: 'Delhi Capitals',
    shortName: 'DC',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/DC.png',
    primaryColor: '#00008B',
    secondaryColor: '#FF0000',
  },
  {
    name: 'Punjab Kings',
    shortName: 'PBKS',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/PBKS.png',
    primaryColor: '#D71920',
    secondaryColor: '#FFFFFF',
  },
  {
    name: 'Gujarat Titans',
    shortName: 'GT',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/GT.png',
    primaryColor: '#1B2133',
    secondaryColor: '#CBA92B',
  },
  {
    name: 'Lucknow Super Giants',
    shortName: 'LSG',
    logo: 'https://scores.iplt20.com/ipl/teamlogos/LSG.png',
    primaryColor: '#0057E2',
    secondaryColor: '#D32C11',
  },
];

export const PLAYER_ROLES = ['BAT', 'BOWL', 'AR', 'WK'];

export const BID_INCREMENTS = (currentBid: number) => {
  if (currentBid < 5000) return 500;
  if (currentBid < 10000) return 1000;
  if (currentBid < 20000) return 2000;
  return 5000;
};
