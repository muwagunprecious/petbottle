export interface CnnReporter {
  id: string;
  name: string;
  role: string;
  pageNumber: number;
  portraitImage: string;
  quote: string;
  location: string;
}

export const cnnReporters: CnnReporter[] = [
  {
    id: 'ivan-watson',
    name: 'Ivan Watson',
    role: 'Senior International Correspondent',
    pageNumber: 2,
    portraitImage: '/slumart-ui/cnn/p2_img_3.jpeg',
    quote:
      'Thank you for standing with truth and humanity on My Freedom Day. From Ijora Badia, Lagos, your voice reminds us that freedom is not abstract, it is lived, protected, and defended. At Slum Art, your courage strengthens our hope and our work.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'erin-burnett',
    name: 'Erin Burnett',
    role: 'Anchor, Erin Burnett OutFront',
    pageNumber: 3,
    portraitImage: '/slumart-ui/cnn/p3_img_4.jpeg',
    quote:
      'Thank you for using your voice to illuminate truth and courage on My Freedom Day. From Ijora Badia, Lagos, your work reminds us that honest storytelling can protect dignity and inspire change. At Slum Art, we are grateful for your commitment to humanity.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'sanjay-gupta',
    name: 'Dr. Sanjay Gupta',
    role: 'Chief Medical Correspondent',
    pageNumber: 4,
    portraitImage: '/slumart-ui/cnn/p4_img_4.jpeg',
    quote:
      'Thank you for using your voice and expertise to serve humanity on My Freedom Day. From Ijora Badia, Lagos, your work reminds us that truth, compassion, and service save lives. At Slum Art, we are deeply grateful.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'dana-bash',
    name: 'Dana Bash',
    role: 'Chief Political Correspondent & Anchor',
    pageNumber: 5,
    portraitImage: '/slumart-ui/cnn/p5_img_4.jpeg',
    quote:
      'Thank you for your courage and clarity in telling stories that hold power to account on My Freedom Day. From Ijora Badia, Lagos, your journalism reminds us that truth strengthens democracy and protects dignity.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'don-lemon',
    name: 'Don Lemon',
    role: 'CNN Anchor & Correspondent',
    pageNumber: 6,
    portraitImage: '/slumart-ui/cnn/p6_img_3.jpeg',
    quote:
      'Thank you for your courage and clarity in telling stories that hold power to account on My Freedom Day. From Ijora Badia, Lagos, your journalism reminds us that truth strengthens democracy and protects dignity.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'randi-kaye',
    name: 'Randi Kaye',
    role: 'Investigative Correspondent',
    pageNumber: 7,
    portraitImage: '/slumart-ui/cnn/p7_img_4.jpeg',
    quote:
      'On My Freedom Day, your storytelling feels like light breaking through silence. From Ijora Badia, Lagos, your words travel far, carrying empathy, truth, and the courage to see people fully. At Slum Art, we feel the power of that humanity.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'kristie-lu-stout',
    name: 'Kristie Lu Stout',
    role: 'Correspondent & Anchor',
    pageNumber: 8,
    portraitImage: '/slumart-ui/cnn/p8_img_4.jpeg',
    quote:
      'On My Freedom Day, your reporting feels like a bridge, carrying distant truths across borders and into human hearts. From Ijora Badia, Lagos, we see how your voice honors dignity and makes the unseen visible.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'clarissa-ward',
    name: 'Clarissa Ward',
    role: 'Chief International Correspondent',
    pageNumber: 9,
    portraitImage: '/slumart-ui/cnn/p9_img_4.jpeg',
    quote:
      'On My Freedom Day, your courage walks into places others fear, carrying truth back to the world. From Ijora Badia, Lagos, we honor the bravery in your storytelling and the humanity you protect.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'laura-coates',
    name: 'Laura Coates',
    role: 'Chief Legal Analyst & Anchor',
    pageNumber: 10,
    portraitImage: '/slumart-ui/cnn/p10_img_4.jpeg',
    quote:
      'Your voice brings clarity where confusion lives and justice where silence once stood. From Ijora Badia, Lagos, we recognize the power of thoughtful journalism to steady societies and protect truth. Thank you for standing firm.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'jeremy-diamond',
    name: 'Jeremy Diamond',
    role: 'Jerusalem Correspondent',
    pageNumber: 11,
    portraitImage: '/slumart-ui/cnn/p11_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your reporting reminds our children that truth can travel from the world\'s centers to its margins. At Slum Art Pet Bottle School, we see how honest journalism plants hope where it\'s most needed.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'christiane-amanpour',
    name: 'Christiane Amanpour',
    role: 'Chief International Anchor',
    pageNumber: 12,
    portraitImage: '/slumart-ui/cnn/p12_img_4.jpeg',
    quote:
      'Veteran international correspondent and global voice for fearless journalism. Your lifelong commitment to reporting from the frontlines of history has taught the world that truth is worth the risk. From Ijora Badia, Lagos, your work reminds our children that courage, clarity, and compassion can shape nations.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'brianna-keilar',
    name: 'Brianna Keilar',
    role: 'CNN Anchor & Correspondent',
    pageNumber: 13,
    portraitImage: '/slumart-ui/cnn/p13_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your reporting reminds our children that truth can travel from the world\'s centers to its margins. At Slum Art Pet Bottle School, we see how honest journalism plants hope where it is most needed.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'eleni-giokos',
    name: 'Eleni Giokos',
    role: 'CNN Anchor & International Correspondent',
    pageNumber: 14,
    portraitImage: '/slumart-ui/cnn/p14_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your reporting shows our children that Africa\'s stories matter and deserve to be told with depth and care. At Slum Art Pet Bottle School, we see how responsible journalism affirms dignity and possibility.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'victor-blackwell',
    name: 'Victor Blackwell',
    role: 'Correspondent & Anchor',
    pageNumber: 15,
    portraitImage: '/slumart-ui/cnn/p15_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your storytelling helps our children feel seen and heard beyond their surroundings. At Slum Art Pet Bottle School, we witness how compassionate journalism can affirm worth and widen possibility.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'nima-elbagir',
    name: 'Nima Elbagir',
    role: 'Chief International Investigative Correspondent',
    pageNumber: 16,
    portraitImage: '/slumart-ui/cnn/p16_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your fearless reporting teaches our children that truth is worth pursuing, even in the hardest places. At Slum Art Pet Bottle School, we see how courageous journalism gives voice to the unheard.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'anderson-cooper',
    name: 'Anderson Cooper',
    role: 'Anchor, Anderson Cooper 360°',
    pageNumber: 17,
    portraitImage: '/slumart-ui/cnn/p17_img_3.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your reporting shows our children that compassion and truth can travel across any distance. At Slum Art Pet Bottle School, we see how humane journalism builds understanding where it is most needed.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'katie-hunt',
    name: 'Katie Hunt',
    role: 'Feature Writer & Science/Culture Correspondent',
    pageNumber: 18,
    portraitImage: '/slumart-ui/cnn/p18_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your reporting shows our children that thoughtful storytelling can shape understanding beyond borders. At Slum Art Pet Bottle School, we see how clarity and care in journalism inspire curiosity and hope.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
  {
    id: 'jamie-gangel',
    name: 'Jamie Gangel',
    role: 'Special Correspondent',
    pageNumber: 19,
    portraitImage: '/slumart-ui/cnn/p19_img_4.jpeg',
    quote:
      'From classrooms built with plastic bottles in Ijora Badia, Lagos, your careful reporting shows our children that truth is strengthened by patience and integrity. At Slum Art Pet Bottle School, we see how responsible journalism builds trust and understanding.',
    location: 'Ijora Badia, Lagos, Nigeria',
  },
];
