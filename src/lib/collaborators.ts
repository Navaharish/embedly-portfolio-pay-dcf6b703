import karthikeshLogo from "@/assets/karthikesh-robotics-logo.png.asset.json";

export type Collaborator = {
  name: string;
  role: string;
  line: string;
  logo: string;
  logoAlt: string;
  linkedin: string;
  linkedinLabel: string;
  website?: string;
};

export const COLLABORATORS: Collaborator[] = [
  {
    name: "KarthiKesh Robotics Private Limited",
    role: "Robotics & Technology Collaborator",
    line: "Autonomous mobile robots, ROS 2 and industrial robotics. Students get a two-day exposure visit to the Chennai facility.",
    logo: karthikeshLogo.url,
    logoAlt: "KarthiKesh Robotics",
    linkedin: "https://www.linkedin.com/company/89769577/",
    linkedinLabel: "View LinkedIn page",
    website: "https://www.karthikeshrobotics.in/",
  },
];
