export enum userAction {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
  CREATE = 'CREATE',
  EXECUTE = 'EXECUTE',
  DELETE = 'DELETE',
  STATUSUPDATE = 'STATUSUPDATE'
}
export enum priviledge {
  USER = 'USER',
  BOOKINGS = 'BOOKINGS',
  TOURTYPES = 'TOURTYPES',
  FACILITIES = 'FACILITIES',
  TRIPS = 'TRIPS',
  EXTRACHARGES = 'EXTRACHARGES',
  TRAVELSTYLES = 'TRAVELSTYLES',
  CONTACTFORM = 'CONTACTFORM',
  OFFERS = 'OFFERS',
  OFFERSTYPE = 'OFFERSTYPE',
}

export const PriviledgeList: {
  [key in priviledge]: {
    LABEL: string;
    ORDER: number;
    CAPABILITIES: Partial<
      {
        [key2 in userAction]: number;
      }
    >;
  };
} = {
  USER: {
    LABEL: 'Users',
    ORDER: 1,
    CAPABILITIES: {
      VIEW: 121,
      EDIT: 122
    },
  },
  BOOKINGS: {
    LABEL: 'Bookings',
    ORDER: 2,
    CAPABILITIES: {
      VIEW: 126,
      CREATE: 127,
      EDIT: 128,
      DELETE: 129,
      STATUSUPDATE: 163
    },
  },
  TOURTYPES: {
    LABEL: 'Tourtypes',
    ORDER: 3,
    CAPABILITIES: {
      VIEW: 130,
      CREATE: 131,
      EDIT: 132,
      DELETE: 133,
    },
  },
  FACILITIES: {
    LABEL: 'Facilities',
    ORDER: 4,
    CAPABILITIES: {
      VIEW: 134,
      CREATE: 135,
      EDIT: 136,
      DELETE: 137,
    },
  },
  TRIPS: {
    LABEL: 'Trips',
    ORDER: 5,
    CAPABILITIES: {
      VIEW: 138,
      CREATE: 139,
      EDIT: 140,
      DELETE: 141,
    },
  },
  EXTRACHARGES: {
    LABEL: 'Extracharges',
    ORDER: 6,
    CAPABILITIES: {
      VIEW: 142,
      CREATE: 143,
      EDIT: 144,
      DELETE: 145,
    },
  },
  TRAVELSTYLES: {
    LABEL: 'Travelstyles',
    ORDER: 7,
    CAPABILITIES: {
      VIEW: 146,
      CREATE: 147,
      EDIT: 148,
      DELETE: 149,
    },
  },
  CONTACTFORM: {
    LABEL: 'Contactform',
    ORDER: 8,
    CAPABILITIES: {
      VIEW: 150,
      CREATE: 151,
      EDIT: 152,
      DELETE: 153,
    },
  },
  OFFERS: {
    LABEL: 'Offers',
    ORDER: 9,
    CAPABILITIES: {
      VIEW: 154,
      CREATE: 155,
      EDIT: 156,
      DELETE: 157,
    },
  },
  OFFERSTYPE: {
    LABEL: 'Offerstype',
    ORDER: 10,
    CAPABILITIES: {
      VIEW: 158,
      CREATE: 159,
      EDIT: 160,
      DELETE: 161
    },
  },
}

const superAdminPermission = [121, 122, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141,
  142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 163];

const managerPermission = [121, 126, 127, 128, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 142, 143, 144, 145, 146, 147, 148, 149,
  150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161];

const userPermission = [121, 126, 127, 128, 130, 134, 138, 142, 146, 151]

export const viewPermissions = [
  {
    "adminPermission": superAdminPermission,
    "adminTitle": "SUPER_ADMIN"
  },
  {
    "managerPermission": managerPermission,
    "managerTitle": "MANAGER"
  },
  {
    "userPermission": userPermission,
    "userTitle": "USER"
  }
];
