import Map "mo:core/Map";
import Time "mo:core/Time";
import List "mo:core/List";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  type GroupId = Text;

  type Group = {
    id : GroupId;
    name : Text;
    createdTime : Time.Time;
    creator : Principal;
    joinCode : Text;
    members : List.List<Principal>;
  };

  module Group {
    public func compareByCreatedTime(group1 : Group, group2 : Group) : Order.Order {
      Text.compare(group1.id, group2.id);
    };
  };

  public type MediaType = {
    #photo;
    #video;
  };

  type MediaId = Text;

  type Media = {
    id : MediaId;
    groupId : GroupId;
    uploader : Principal;
    uploadTime : Time.Time;
    fileName : Text;
    mediaType : MediaType;
    blob : Storage.ExternalBlob;
  };

  type Metadata = {
    id : Text;
    fileName : Text;
    uploadTime : Time.Time;
    uploader : Principal;
    mediaType : MediaType;
  };

  module Media {
    public func compareByUploadTime(media1 : Media, media2 : Media) : Order.Order {
      Text.compare(media1.id, media2.id);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let groups = Map.empty<GroupId, Group>();
  let media = Map.empty<MediaId, Media>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func checkIfGroupExists(groupId : GroupId) {
    if (not groups.containsKey(groupId)) {
      Runtime.trap("Group not found");
    };
  };

  func validateGroupMembership({ caller } : { caller : Principal }, groupId : GroupId) {
    checkIfGroupExists(groupId);

    switch (groups.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        switch (group.members.find(func(member) { member == caller })) {
          case (?_) {};
          case (null) { Runtime.trap("Caller is not a member of this group") };
        };
      };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createGroup(groupName : Text) : async GroupId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create groups");
    };

    let groupId = groupName.concat(caller.toText());
    let joinCode = groupId.concat("-").concat(Time.now().toText());

    let newGroup : Group = {
      id = groupId;
      name = groupName;
      createdTime = Time.now();
      creator = caller;
      joinCode;
      members = List.fromArray([caller]);
    };

    groups.add(groupId, newGroup);
    groupId;
  };

  public shared ({ caller }) func joinGroup(_groupId : GroupId, joinCode : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can join groups");
    };

    if (_groupId == "") {
      Runtime.trap("GroupId cannot be empty. ");
    };
    checkIfGroupExists(_groupId);

    switch (groups.get(_groupId)) {
      case (?_group) {
        switch (_group.members.find(func(member) { member == caller })) {
          case (?_) {
            Runtime.trap("User is already a member of this group");
          };
          case (null) {
            if (_group.joinCode != joinCode) {
              Runtime.trap("Invalid join code");
            };
            let updatedMembers = _group.members.clone();
            updatedMembers.add(caller);
            let updatedGroup : Group = {
              id = _group.id;
              name = _group.name;
              createdTime = _group.createdTime;
              creator = _group.creator;
              joinCode = _group.joinCode;
              members = updatedMembers;
            };
            groups.add(_group.id, updatedGroup);
          };
        };
      };
      case (null) { Runtime.trap("Group not found") };
    };
  };

  public query ({ caller }) func getGroup(_groupId : GroupId) : async { id : GroupId; name : Text; createdTime : Time.Time; creator : Principal; joinCode : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get groups");
    };

    validateGroupMembership({ caller }, _groupId);

    switch (groups.get(_groupId)) {
      case (null) { Runtime.trap("Unknown error retrieving group ") };
      case (?_group) {
        {
          id = _group.id;
          name = _group.name;
          createdTime = _group.createdTime;
          creator = _group.creator;
          joinCode = _group.joinCode;
        };
      };
    };
  };

  public query ({ caller }) func getUserGroups() : async [{ id : GroupId; name : Text; createdTime : Time.Time; creator : Principal; joinCode : Text }] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get user groups");
    };

    groups.values().toArray().filter(func(group) { group.members.find(func(member) { member == caller }) != null }).map(
      func(_group) {
        toGroupReturn(_group);
      }
    );
  };

  public shared ({ caller }) func uploadMedia(groupId : GroupId, fileName : Text, blob : Storage.ExternalBlob, mediaType : MediaType) : async MediaId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can upload media");
    };

    validateGroupMembership({ caller }, groupId);

    let blobId = "";
    let mediaId = blobId.concat(fileName);

    let mediaItem : Media = {
      id = mediaId;
      groupId;
      uploader = caller;
      uploadTime = Time.now();
      fileName;
      mediaType;
      blob;
    };

    media.add(mediaId, mediaItem);
    mediaId;
  };

  public query ({ caller }) func getGroupMedia(groupId : GroupId) : async [Media] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get group media");
    };

    validateGroupMembership({ caller }, groupId);

    media.values().toArray().filter(func(item) { item.groupId == groupId }).sort(Media.compareByUploadTime);
  };

  public query ({ caller }) func getMediaMetadata(groupId : GroupId) : async [Metadata] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get media metadata");
    };

    validateGroupMembership({ caller }, groupId);

    let filteredMedia = media.values().toArray().filter(
      func(item) { item.groupId == groupId }
    );

    filteredMedia.map(func(item) { toMediaMetadata(item) });
  };

  public query ({ caller }) func getUserMedia() : async [Media] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get user media");
    };

    let userGroupIds = groups.values().toArray().filter(
      func(group) { group.members.find(func(member) { member == caller }) != null }
    ).map(func(group) { group.id });

    media.values().toArray().filter(
      func(item) { item.uploader == caller and userGroupIds.find(func(gid) { gid == item.groupId }) != null }
    );
  };

  public query ({ caller }) func getMediaBlob(groupId : GroupId, mediaId : MediaId) : async (Text, [Nat8]) {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get media blobs");
    };

    validateGroupMembership({ caller }, groupId);

    switch (media.get(mediaId)) {
      case (null) { Runtime.trap("Media not found") };
      case (?mediaItem) {
        if (mediaItem.groupId != groupId) {
          Runtime.trap("Media does not belong to specified group");
        };
        (mediaItem.fileName, []);
      };
    };
  };

  public query ({ caller }) func getMediaById(_groupId : GroupId, mediaId : MediaId) : async Media {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get media");
    };

    validateGroupMembership({ caller }, _groupId);

    switch (media.get(mediaId)) {
      case (?_media) {
        if (_media.groupId != _groupId) {
          Runtime.trap("Media does not belong to specified group");
        };
        _media;
      };
      case (null) { Runtime.trap("Media not found") };
    };
  };

  func toGroupReturn(_group : Group) : {
    id : GroupId;
    name : Text;
    createdTime : Time.Time;
    creator : Principal;
    joinCode : Text;
  } {
    {
      id = _group.id;
      name = _group.name;
      createdTime = _group.createdTime;
      creator = _group.creator;
      joinCode = _group.joinCode;
    };
  };

  func toMediaMetadata(_media : Media) : Metadata {
    {
      id = _media.id;
      fileName = _media.fileName;
      uploadTime = _media.uploadTime;
      uploader = _media.uploader;
      mediaType = _media.mediaType;
    };
  };
};
