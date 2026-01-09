// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title Voting
 * @dev Smart contract untuk sistem voting terdesentralisasi
 * @notice Contract ini memungkinkan user untuk membuat proposal dan memberikan vote
 */
contract Voting {
    // Struktur data untuk proposal
    struct Proposal {
        uint256 id;
        string title;
        string description;
        uint256 yesVotes;
        uint256 noVotes;
        uint256 createdAt;
        uint256 deadline;
        address creator;
        bool active;
    }

    // State variables
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    uint256 public proposalCount;

    // Events
    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed creator,
        string title,
        uint256 deadline
    );

    event Voted(
        uint256 indexed proposalId,
        address indexed voter,
        bool support
    );

    event ProposalEnded(
        uint256 indexed proposalId,
        uint256 yesVotes,
        uint256 noVotes
    );

    // Modifiers
    modifier proposalExists(uint256 _proposalId) {
        require(_proposalId > 0 && _proposalId <= proposalCount, "Proposal does not exist");
        _;
    }

    modifier proposalActive(uint256 _proposalId) {
        require(proposals[_proposalId].active, "Proposal is not active");
        require(block.timestamp < proposals[_proposalId].deadline, "Proposal deadline has passed");
        _;
    }

    modifier hasNotVoted(uint256 _proposalId) {
        require(!hasVoted[_proposalId][msg.sender], "You have already voted");
        _;
    }

    /**
     * @dev Membuat proposal baru
     * @param _title Judul proposal
     * @param _description Deskripsi proposal
     * @param _duration Durasi voting dalam detik
     */
    function createProposal(
        string memory _title,
        string memory _description,
        uint256 _duration
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        require(_duration > 0, "Duration must be greater than 0");
        require(_duration <= 30 days, "Duration cannot exceed 30 days");

        proposalCount++;
        uint256 deadline = block.timestamp + _duration;

        proposals[proposalCount] = Proposal({
            id: proposalCount,
            title: _title,
            description: _description,
            yesVotes: 0,
            noVotes: 0,
            createdAt: block.timestamp,
            deadline: deadline,
            creator: msg.sender,
            active: true
        });

        emit ProposalCreated(proposalCount, msg.sender, _title, deadline);

        return proposalCount;
    }

    /**
     * @dev Memberikan vote pada proposal
     * @param _proposalId ID proposal
     * @param _support true untuk Yes, false untuk No
     */
    function vote(uint256 _proposalId, bool _support)
        external
        proposalExists(_proposalId)
        proposalActive(_proposalId)
        hasNotVoted(_proposalId)
    {
        hasVoted[_proposalId][msg.sender] = true;

        if (_support) {
            proposals[_proposalId].yesVotes++;
        } else {
            proposals[_proposalId].noVotes++;
        }

        emit Voted(_proposalId, msg.sender, _support);
    }

    /**
     * @dev Mengakhiri proposal (hanya creator yang bisa)
     * @param _proposalId ID proposal
     */
    function endProposal(uint256 _proposalId)
        external
        proposalExists(_proposalId)
    {
        Proposal storage proposal = proposals[_proposalId];
        require(msg.sender == proposal.creator, "Only creator can end proposal");
        require(proposal.active, "Proposal already ended");

        proposal.active = false;

        emit ProposalEnded(
            _proposalId,
            proposal.yesVotes,
            proposal.noVotes
        );
    }

    /**
     * @dev Mendapatkan detail proposal
     * @param _proposalId ID proposal
     */
    function getProposal(uint256 _proposalId)
        external
        view
        proposalExists(_proposalId)
        returns (
            uint256 id,
            string memory title,
            string memory description,
            uint256 yesVotes,
            uint256 noVotes,
            uint256 createdAt,
            uint256 deadline,
            address creator,
            bool active
        )
    {
        Proposal memory p = proposals[_proposalId];
        return (
            p.id,
            p.title,
            p.description,
            p.yesVotes,
            p.noVotes,
            p.createdAt,
            p.deadline,
            p.creator,
            p.active
        );
    }

    /**
     * @dev Mendapatkan semua proposal aktif
     */
    function getActiveProposals() external view returns (uint256[] memory) {
        uint256 activeCount = 0;

        // Hitung jumlah proposal aktif
        for (uint256 i = 1; i <= proposalCount; i++) {
            if (proposals[i].active && block.timestamp < proposals[i].deadline) {
                activeCount++;
            }
        }

        // Buat array dengan ukuran yang tepat
        uint256[] memory activeProposalIds = new uint256[](activeCount);
        uint256 index = 0;

        // Isi array dengan ID proposal aktif
        for (uint256 i = 1; i <= proposalCount; i++) {
            if (proposals[i].active && block.timestamp < proposals[i].deadline) {
                activeProposalIds[index] = i;
                index++;
            }
        }

        return activeProposalIds;
    }

    /**
     * @dev Mendapatkan semua proposal
     */
    function getAllProposals() external view returns (uint256[] memory) {
        uint256[] memory allProposalIds = new uint256[](proposalCount);

        for (uint256 i = 0; i < proposalCount; i++) {
            allProposalIds[i] = i + 1;
        }

        return allProposalIds;
    }

    /**
     * @dev Cek apakah address sudah vote pada proposal
     */
    function hasUserVoted(uint256 _proposalId, address _user)
        external
        view
        proposalExists(_proposalId)
        returns (bool)
    {
        return hasVoted[_proposalId][_user];
    }

    /**
     * @dev Mendapatkan total votes pada proposal
     */
    function getTotalVotes(uint256 _proposalId)
        external
        view
        proposalExists(_proposalId)
        returns (uint256)
    {
        return proposals[_proposalId].yesVotes + proposals[_proposalId].noVotes;
    }
}
